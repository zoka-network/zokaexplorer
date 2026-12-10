import { NETWORK_ID } from "./config";
import init, { addressKind, integratedShort, integratedTag, zokaIdInput } from "./scan-wasm/zoka_pq_scan_wasm.js";

// What an address is, read in this page with the node's own code (the scan
// WebAssembly, built from zoka-pq-pool). On the mainnet a wallet's address
// and an exchange's deposit address look alike (ZQ…, 63 characters, the
// customer code inside): only decoding tells them apart.

export interface AddressReading {
  /** "short" (a wallet's address), "integrated" (a deposit address), "full", or "" for none. */
  kind: "short" | "integrated" | "full" | "";
  /** The wallet's address: itself, the one inside a deposit address, or a full one's. */
  short: string;
  /** A deposit address's customer code, in decimal. */
  tag: string;
  /** What its Zoka ID is made from: on the mainnet, the whole address with its code. */
  idInput: string;
}

let ready: Promise<unknown> | null = null;

export async function readAddress(text: string): Promise<AddressReading> {
  ready ??= init();
  await ready;
  const kind = addressKind(text, NETWORK_ID) as AddressReading["kind"];
  const idInput = zokaIdInput(text, NETWORK_ID);
  if (kind === "integrated") {
    return { kind, short: integratedShort(text, NETWORK_ID), tag: integratedTag(text, NETWORK_ID), idInput };
  }
  // A full address's Zoka ID input is its short address (code 0 on the mainnet).
  if (kind === "full") return { kind, short: idInput, tag: "", idInput };
  return { kind, short: kind ? text.trim() : "", tag: "", idInput };
}
