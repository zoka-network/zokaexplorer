import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import SiteFooter from "./SiteFooter";

describe("the footer", () => {
  it("links the same networks as zoka.network", () => {
    render(<SiteFooter />);
    const expected: Record<string, string> = {
      GitHub: "https://github.com/zoka-network",
      "X / Twitter": "https://x.com/zokanetwork",
      Discord: "https://discord.gg/uZRPcNb3m7",
    };
    for (const [name, href] of Object.entries(expected)) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
    }
  });

  it("links the testnet's other sites", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: "zoka.network ↗" })).toHaveAttribute("href", "https://zoka.network");
    expect(screen.getByRole("link", { name: "Web wallet ↗" })).toHaveAttribute("href", "https://wallet.zoka.network");
    expect(screen.getByRole("link", { name: "Mining pool ↗" })).toHaveAttribute("href", "https://testnet-pool.zoka.network");
    expect(screen.getByRole("link", { name: "Faucet ↗" })).toHaveAttribute("href", "https://faucet.zoka.network");
  });
});
