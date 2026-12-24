import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { DevelopmentSchedule, TreasuryView } from "./Treasury";
import { addMonths, developmentSchedule } from "@/lib/schedule";
import type { TreasuryReport } from "@/lib/types";
import { takeHandedOver } from "@/lib/viewkey";

const report: TreasuryReport = {
  height: 40,
  scanning: false,
  held_atoms: 4_000_000,
  issued_atoms: 5_000_000,
  circulating_atoms: 1_000_000,
  depth: 3,
  wallets: [
    {
      label: "Development",
      note: "Released in monthly steps.",
      address: "zqtest2synthetic",
      view_key: "zqtestview2synthetic",
      balance_atoms: 4_000_000,
      received_atoms: 9_000_000,
      sent_atoms: 5_000_000,
      change_atoms: 4_000_000,
      recent: [
        { height: 7, txid: "02".repeat(32), direction: "out", atoms: 5_000_000, paid_atoms: 999_800, change_atoms: 4_000_000, fee_atoms: 200 },
        { height: 7, txid: "02".repeat(32), direction: "in", coinbase: false, atoms: 4_000_000 },
        { height: 1, txid: "01".repeat(32), direction: "in", coinbase: true, atoms: 5_000_000 },
      ],
    },
  ],
};

function show(value = report) {
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<TreasuryView report={value} />} />
        <Route path="/wallet" element={<p>wallet page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("the treasury page", () => {
  it("counts a payment once: what left, not the change that came back", () => {
    show();
    const wallet = screen.getByRole("region", { name: "Development" });
    const rows = within(wallet).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByText("Sent")).toBeInTheDocument();
    expect(within(rows[0]).getByText(/−1 ZKA/)).toBeInTheDocument();
    expect(within(rows[1]).getByText("Mined")).toBeInTheDocument();
    expect(within(wallet).getByText("Released in monthly steps.")).toBeInTheDocument();
  });

  it("marks a spend found by its nullifiers and says the key sees every spend", () => {
    const wallet = report.wallets[0];
    show({
      ...report,
      wallets: [
        {
          ...wallet,
          sees_every_spend: true,
          recent: wallet.recent.map((movement) =>
            movement.direction === "out" ? { ...movement, declared: false } : movement,
          ),
        },
      ],
    });
    const region = screen.getByRole("region", { name: "Development" });
    const rows = within(region).getAllByRole("row").slice(1);
    expect(within(rows[0]).getByText("Undeclared")).toBeInTheDocument();
    expect(within(rows[1]).queryByText("Undeclared")).toBeNull();
    expect(within(region).getByText(/Every spend of this wallet shows here/)).toBeInTheDocument();
  });

  it("shows no spend note on the testnet's report", () => {
    show();
    expect(screen.queryByText("Undeclared")).toBeNull();
    expect(screen.queryByText(/Every spend of this wallet shows here/)).toBeNull();
  });

  it("hands the view key to My wallet so anyone can check the balance", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Check it yourself" }));
    expect(screen.getByText("wallet page")).toBeInTheDocument();
    expect(takeHandedOver()).toBe("zqtestview2synthetic");
  });

  it("says so while the explorer's node is still reading", () => {
    show({ ...report, scanning: true });
    expect(screen.getByRole("status")).toHaveTextContent(/still reading the treasury/);
  });
});

describe("Development's schedule", () => {
  const Z = 1_000_000;
  // 15 February 2027, 18:00 UTC.
  const opening = Date.UTC(2027, 1, 15, 18) / 1000;

  it("counts calendar months, and the 31st falls on the month's last day", () => {
    const jan31 = Date.UTC(2027, 0, 31) / 1000;
    expect(new Date(addMonths(jan31, 1) * 1000).toISOString()).toBe("2027-02-28T00:00:00.000Z");
    expect(developmentSchedule(2_000_000 * Z, opening, addMonths(opening, 1) - 1).months).toBe(0);
    expect(developmentSchedule(2_000_000 * Z, opening, addMonths(opening, 1)).months).toBe(1);
    expect(developmentSchedule(0, opening, addMonths(opening, 40)).months).toBe(24);
  });

  it("releases nothing while the premine is still whole, and 500,000 at launch", () => {
    expect(developmentSchedule(5_000_000 * Z, opening, opening + 60)).toMatchObject({ released: 0, ahead: 0 });
    // After the three payments of the split, with their fees.
    const launch = developmentSchedule(2_000_000 * Z - 600, opening, opening + 600);
    expect(launch).toMatchObject({ released: 500_000 * Z + 600, allowed: 500_000 * Z, ahead: 0 });
  });

  it("says when Development released more than the steps due", () => {
    const three = addMonths(opening, 3) + 60;
    expect(developmentSchedule(1_750_000 * Z, opening, three).ahead).toBe(0);
    const early = developmentSchedule(1_800_000 * Z, opening, addMonths(opening, 1) + 60);
    expect(early.allowed).toBe(583_333_330_000);
    expect(early.ahead).toBe(700_000 * Z - 583_333_330_000 - Z);
    render(<DevelopmentSchedule balance={1_800_000 * Z} opening={opening} now={addMonths(opening, 1) + 60} />);
    expect(screen.getByText(/Ahead of the schedule by 116,665.67/)).toBeInTheDocument();
    expect(screen.getByText(/on 15 Apr 2027/)).toBeInTheDocument();
  });
});
