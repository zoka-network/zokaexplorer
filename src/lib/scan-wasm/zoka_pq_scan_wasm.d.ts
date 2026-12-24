/* tslint:disable */
/* eslint-disable */

export class Scanner {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * Read one `/scan2` page (it has to start at [`Scanner::next`]); returns
     * the tip the node had when it served it.
     */
    addPage2(bytes: Uint8Array): number;
    /**
     * Read one page (it has to start at [`Scanner::next`]); returns the tip
     * the node had when it served it.
     */
    add_page(bytes: Uint8Array): number;
    /**
     * The short address whose payments this key sees.
     */
    address(): string;
    /**
     * JSON (atoms) at the last block read. Full keys retain the balance
     * fields; incoming keys return receipts only, never a fabricated balance
     * or a sent list. `kind` tells the page which fields it may display.
     */
    balance(): string;
    /**
     * `network`: 1 mainnet, 2 testnet, 3 regtest.
     */
    constructor(view_key: string, network: number);
    /**
     * The height of the next block it needs: ask for `/scan?from=<next>`.
     */
    next(): number;
    /**
     * Which pages it reads: `"scan2"` for a full view key that sees every
     * spend (the mainnet's), `"scan"` otherwise. Ask for `/<pages>?from=…`
     * and hand them to [`Scanner::add_page2`] or [`Scanner::add_page`].
     */
    pages(): string;
    /**
     * Whether the balance counts every spend, declared or not.
     */
    seesEverySpend(): boolean;
}

/**
 * `"full"`, `"short"` (on the mainnet: a wallet's own address, code 0),
 * `"integrated"` (an exchange's deposit address) or `""` for none of
 * `network`'s.
 */
export function addressKind(text: string, network: number): string;

/**
 * The wallet address inside an exchange's deposit address; `""` if `text`
 * is not one.
 */
export function integratedShort(text: string, network: number): string;

/**
 * The customer code of an exchange's deposit address, in decimal (a `u64`
 * does not fit a JavaScript number); `""` if `text` is not one.
 */
export function integratedTag(text: string, network: number): string;

/**
 * The coin's symbol on `network`: `ZOKA` on the mainnet, `ZKA` elsewhere.
 */
export function ticker(network: number): string;

/**
 * What the Zoka ID of `text` is made from (`docs/ZOKA-ID.md`): on the
 * mainnet the whole address, customer code included; elsewhere the short
 * address. `""` if `text` is not an address of `network`.
 */
export function zokaIdInput(text: string, network: number): string;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_scanner_free: (a: number, b: number) => void;
    readonly addressKind: (a: number, b: number, c: number) => [number, number];
    readonly integratedShort: (a: number, b: number, c: number) => [number, number];
    readonly integratedTag: (a: number, b: number, c: number) => [number, number];
    readonly scanner_addPage2: (a: number, b: number, c: number) => [number, number, number];
    readonly scanner_add_page: (a: number, b: number, c: number) => [number, number, number];
    readonly scanner_address: (a: number) => [number, number, number, number];
    readonly scanner_balance: (a: number) => [number, number];
    readonly scanner_new: (a: number, b: number, c: number) => [number, number, number];
    readonly scanner_next: (a: number) => number;
    readonly scanner_pages: (a: number) => [number, number];
    readonly scanner_seesEverySpend: (a: number) => number;
    readonly ticker: (a: number) => [number, number];
    readonly zokaIdInput: (a: number, b: number, c: number) => [number, number];
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
