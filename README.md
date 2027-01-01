# ZokaScan

The block explorer of Zoka Quantic, at [zokascan.cc](https://zokascan.cc). Public
data comes from the node. View keys are read in the browser and are never sent to
the API, put in a URL or stored.

![The home page of ZokaScan](docs/images/zokascan.png)

![The network charts of ZokaScan](docs/images/network.png)

## View keys

My wallet and the search box accept full view keys (`zqtestview2…`) and
incoming-only ones (`zqtestviewin2…`), and the scanner detects which one it is. A
full key shows balance, payments sent and history. An incoming-only key shows
payments received and marked change, without a balance or a list of payments sent.
Older wallets did not mark their change, so it can appear as a payment received;
the page says so.

## Build and test

```sh
npm ci
npm test
npx tsc --noEmit -p tsconfig.app.json
npm run build
```

The scanner is `crates/zoka-pq-scan-wasm` of the
[node repository](https://github.com/zoka-network/zokanetwork). To update it:

```powershell
& <node repository>\scripts\build-wasm.ps1 -Crate zoka-pq-scan-wasm
cd <zokaexplorer>
npm run update-wasm -- <node repository>
```

`src/lib/scan-wasm/SOURCE.txt` records the commit and the hashes. The tests run
that WebAssembly on encrypted outputs of synthetic accounts (fixed public seeds),
and cover both kinds of view key and the cancelling of a scan. To regenerate the
fixture, from the root of the node repository:

```sh
cargo run --release --manifest-path crates/zoka-pq-scan-wasm/Cargo.toml --example incoming_fixture -- <zokaexplorer>/src/test/fixtures/incoming.json
```

The fixtures hold no data of real wallets. Building does not publish the site.

## The mainnet explorer (ready, not published)

One site per network: the network is fixed when the site is built. Without
variables the build is the testnet explorer. The mainnet one needs its node's API
and refuses to build without it:

```sh
VITE_ZOKA_NETWORK=mainnet VITE_API_URL=https://<mainnet API> \
VITE_ZOKA_WALLET=https://<mainnet web wallet> npm run build
```

`VITE_ZOKA_WALLET` is optional; without it the footer does not link the wallet. On
the mainnet:

- The coin is **ZOKA**.
- The search box takes any 63-character `ZQ…` address to its page, which reads it
  with the WebAssembly (`addressKind`). A wallet's address is looked up in the
  directory; an exchange deposit address shows the wallet, the customer code and
  its own Zoka ID. The long form is called the "full payment key".
- The Zoka ID covers the whole address, customer code included (`zokaIdInput`).
- There is no faucet, and `dist/_headers` lets the page read that API instead of
  `api.zokascan.cc`.
- Cloudflare's `/scan` function takes `ZOKA_API` from the variables of the Pages
  project; the mainnet build still reads the pages straight from the API.

## License

Created and maintained by **Natosh Zoka**.

[MIT](LICENSE). The bundled fonts keep their own licenses.
