// ZokaScan reads the public, read-only API of a Zoka node (`quantic-pq-node
// serve --public-api`): in production the team's explorer node, published by
// a tunnel at api.zokascan.cc; in development the one running on this PC.
//
// One explorer per network (docs/HOJA-MAINNET.md of the node, D3): the network
// is fixed when the site is built. `VITE_ZOKA_NETWORK=mainnet` builds the
// mainnet's, which needs `VITE_API_URL` (vite.config.ts refuses the build
// without it); anything else builds the testnet's, as before.
export const MAINNET = import.meta.env.VITE_ZOKA_NETWORK === "mainnet";
export const CHAIN_ID = MAINNET ? "zoka-quantic-mainnet" : "zoka-quantic-testnet-v3";
export const NETWORK_LABEL = MAINNET ? "Zoka Quantic Mainnet" : "Zoka Quantic Testnet";
// The coin: ZOKA on the mainnet, ZKA on the testnet (the node's `ticker`).
export const TICKER = MAINNET ? "ZOKA" : "ZKA";
// What the explorer searches by. On the mainnet that is the one address,
// `ZQ…` of 63 characters; an exchange's deposit address looks the same, with
// its customer code inside, and only decoding tells them apart (addressKind
// in the scan WebAssembly). The testnet keeps its short addresses.
export const ADDRESS_PREFIX = MAINNET ? "ZQ" : "zqtest2";
export const ADDRESS_NAME = MAINNET ? "address" : "short address";
export const ADDRESS_LENGTH = MAINNET ? 63 : 57;
// The long form behind an address: a "full payment key" on the mainnet.
export const FULL_PREFIX = MAINNET ? "ZQKEY" : "zqtest2";
export const FULL_NAME = MAINNET ? "full payment key" : "full address";
// An exchange's deposit address on the testnet: its short address plus a
// customer code, with a prefix of its own.
export const INTEGRATED_PREFIX = MAINNET ? "" : "zqtesti2";
// What `quantic-pq-wallet show-view-key` prints on this network.
export const VIEW_KEY_PREFIX = MAINNET ? "zqview2" : "zqtestview2";
export const INCOMING_VIEW_KEY_PREFIX = MAINNET ? "zqviewin2" : "zqtestviewin2";
// The pool's network byte: 1 mainnet, 2 testnet, 3 regtest.
export const NETWORK_ID = MAINNET ? 1 : 2;

const configured = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
export const API_URL = (
  configured || (import.meta.env.DEV ? "http://127.0.0.1:9181" : "https://api.zokascan.cc")
).replace(/\/+$/, "");

// Scan pages: in production through zokascan.cc's own /scan (functions/scan.js),
// which caches the immutable ones at Cloudflare's edge; in development, the node.
export const SCAN_BASE = configured || import.meta.env.DEV ? API_URL : "";

export const ATOMS_PER_ZKA = 1_000_000;
export const TARGET_BLOCK_SECS = 120;
export const COINBASE_MATURITY = 60;
export const MAX_SUPPLY_ZKA = 23_000_000;

// The spend proof since this height: on the testnet v4 came as a network
// upgrade, not a restart (zoka-pq-pool's TESTNET_PROOF_V4_HEIGHT); the
// mainnet has it from its first block.
export const PROOF_V4_HEIGHT = MAINNET ? 1 : 10_000;
// A v4 proof as measured for two and for eight spent notes (docs/PRUEBA-V4.md
// of the node repository). Every payment has two outputs.
export const PROOF_V4_BYTES = { two: 737_480, eight: 796_449 } as const;
// Zoka's own iroh relays. Nodes also know n0's and use the fastest.
export const RELAYS = "relay1 and relay2.zoka.network";

// Chart marks: the Quantic pink, a step deeper than the text pink so a thin
// line still reads on black.
export const CHART_INK = "#d9659f";

// How often the front page asks for news, and when its data counts as late.
export const REFRESH_MS = 15_000;
export const STALE_AFTER_SECS = 20 * 60;

export const ZOKA_SITE = "https://zoka.network";
export const ZSILENT_RELEASES = "https://github.com/zoka-network/zsilent-core/releases";
export const EXPLORER_REPO = "https://github.com/zoka-network/zokaexplorer";
export const DISCORD = "https://discord.gg/uZRPcNb3m7";
// GitHub, X and Discord, as in the footer of zoka.network.
export const GITHUB_ORG = "https://github.com/zoka-network";
export const X_URL = "https://x.com/zokanetwork";
// The testnet's other public sites, linked from the footer (the faucet and the
// pool stay on the testnet; the mainnet wallet gets its own site).
export const WALLET_URL = MAINNET
  ? ((import.meta.env.VITE_ZOKA_WALLET as string | undefined) ?? "").trim()
  : "https://wallet.zoka.network";
export const POOL_URL = MAINNET ? "" : "https://testnet-pool.zoka.network";
export const FAUCET_URL = MAINNET ? "" : "https://faucet.zoka.network";
