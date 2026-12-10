// The network a build follows (VITE_ZOKA_NETWORK), fixed when the site is built.
import { afterEach, describe, expect, it, vi } from "vitest";

async function config() {
  vi.resetModules();
  return import("./config");
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("network of the build", () => {
  it("is the testnet unless the build says mainnet", async () => {
    const testnet = await config();
    expect([testnet.MAINNET, testnet.NETWORK_ID, testnet.TICKER]).toEqual([false, 2, "ZKA"]);
    expect([testnet.CHAIN_ID, testnet.ADDRESS_PREFIX, testnet.INTEGRATED_PREFIX]).toEqual([
      "zoka-quantic-testnet-v3",
      "zqtest2",
      "zqtesti2",
    ]);
    expect(testnet.FAUCET_URL).toBe("https://faucet.zoka.network");
    expect(testnet.PROOF_V4_HEIGHT).toBe(10_000);

    vi.stubEnv("VITE_ZOKA_NETWORK", "mainnet");
    vi.stubEnv("VITE_API_URL", "https://api.example.test/");
    const mainnet = await config();
    expect([mainnet.MAINNET, mainnet.NETWORK_ID, mainnet.TICKER]).toEqual([true, 1, "ZOKA"]);
    expect([mainnet.CHAIN_ID, mainnet.NETWORK_LABEL]).toEqual(["zoka-quantic-mainnet", "Zoka Quantic Mainnet"]);
    expect([mainnet.ADDRESS_PREFIX, mainnet.ADDRESS_LENGTH, mainnet.FULL_PREFIX]).toEqual(["ZQ", 63, "ZQKEY"]);
    expect([mainnet.VIEW_KEY_PREFIX, mainnet.INCOMING_VIEW_KEY_PREFIX]).toEqual(["zqview2", "zqviewin2"]);
    expect(mainnet.API_URL).toBe("https://api.example.test");
    expect(mainnet.SCAN_BASE).toBe("https://api.example.test");
    expect(mainnet.FAUCET_URL).toBe("");
    expect(mainnet.PROOF_V4_HEIGHT).toBe(1);
  });
});
