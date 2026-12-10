// The address page of a mainnet explorer: a wallet's address and an exchange's
// deposit address look alike there (ZQ…, 63 characters), so the page reads
// the address first. The reading is mocked; scan-wasm.test.ts checks the real one.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

const MAINNET = "ZQ2ywrjCmqnKp8qSKRny1NtswTYki31scU9nqPJCKZuvzHvpP4AHbwYzSNheS9c";
const MAINNET_TAG_42 = "ZQ2ywrjCmqnKp8qSKRny1NtswTYki31scU9nqPJCKZuvzHvpP4AHbwYzX6arr8v";

const reading = vi.hoisted(() => ({ value: null as unknown }));
const lookups = vi.hoisted(() => [] as string[]);
vi.mock("@/lib/address", () => ({ readAddress: async () => reading.value }));
vi.mock("@/lib/api", async (original) => {
  const real = await original<typeof import("@/lib/api")>();
  return {
    ...real,
    api: {
      ...real.api,
      address: async (text: string) => {
        lookups.push(text);
        return { address: "ZQKEY" + "x".repeat(40), short_address: text };
      },
    },
  };
});

async function page(address: string) {
  vi.resetModules();
  vi.stubEnv("VITE_ZOKA_NETWORK", "mainnet");
  vi.stubEnv("VITE_API_URL", "https://api.example.test");
  const { default: AddressDetail } = await import("./AddressDetail");
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[`/address/${address}`]}>
        <Routes>
          <Route path="/address/:address" element={<AddressDetail />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.unstubAllEnvs();
  lookups.length = 0;
});

describe("a mainnet address page", () => {
  it("names an exchange's deposit address, its wallet and its code, without asking the directory", async () => {
    reading.value = { kind: "integrated", short: MAINNET, tag: "42", idInput: MAINNET_TAG_42 };
    await page(MAINNET_TAG_42);
    expect(await screen.findByText(/An exchange's deposit address/)).toBeInTheDocument();
    expect(screen.getByText(/customer code 42/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: MAINNET })).toHaveAttribute("href", `/address/${MAINNET}`);
    expect(screen.getByText("Deposit address")).toBeInTheDocument();
    expect(screen.getByTestId("zoka-id")).toBeInTheDocument();
    expect(lookups).toEqual([]);
  });

  it("looks a wallet's address up in the directory and calls the long form a full payment key", async () => {
    reading.value = { kind: "short", short: MAINNET, tag: "", idInput: MAINNET };
    await page(MAINNET);
    expect(await screen.findByText("Full payment key")).toBeInTheDocument();
    expect(lookups).toEqual([MAINNET]);
  });

  it("says when the text is no mainnet address", async () => {
    reading.value = { kind: "", short: "", tag: "", idInput: "" };
    await page("ZQnope");
    expect(await screen.findByText(/This is not an address of Zoka Quantic Mainnet/)).toBeInTheDocument();
    expect(screen.queryByTestId("zoka-id")).toBeNull();
  });
});
