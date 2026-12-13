import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { TreasuryView } from "./Treasury";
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
