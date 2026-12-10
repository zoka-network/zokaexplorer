/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "mainnet" builds the mainnet explorer; anything else, the testnet one. */
  readonly VITE_ZOKA_NETWORK?: string;
  /** The node's public API (required for a mainnet build). */
  readonly VITE_API_URL?: string;
  /** The mainnet web wallet, linked from the footer (optional). */
  readonly VITE_ZOKA_WALLET?: string;
}
