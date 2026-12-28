import Layout from "@/components/Layout";
import { ADDRESS_PREFIX, API_URL, EXPLORER_REPO, FULL_NAME, MAINNET, TICKER } from "@/lib/config";

interface Endpoint {
  method?: "GET" | "POST";
  path: string;
  what: string;
  example?: string;
}

// The examples are real answers of the testnet node, cut short with "…".
const ENDPOINTS: Endpoint[] = [
  {
    path: "/status",
    what: "The chain tip, issued supply, the next block's difficulty and estimated hashrate, the latest checkpoint, the explorer node's peers and its version.",
    example:
      '{"chain_id":"zoka-quantic-testnet-v3","height":29420,"next_difficulty_bits":18,"hashrate_estimate_hps":3880,"node_version":"5.4.1",…}',
  },
  {
    path: "/blocks/recent?count=N",
    what: "The latest N block summaries, newest first (N ≤ 25).",
  },
  {
    path: "/blocks/{height}/summary",
    what: "One canonical block: header, reward, fees, difficulty, confirmations and its transactions (id, kind, inputs, outputs, fee, sizes), without the proofs. Block 10,642 holds the first payment with a v4 proof.",
    example:
      '{"height":10642,"transactions":[{"kind":"coinbase",…},{"kind":"transfer","inputs":2,"outputs":2,"fee_atoms":200,"proof_bytes":745595,…}],…}',
  },
  {
    path: "/blocks/hash/{hash}/summary",
    what: "The same for a stored block by its hash, canonical or not.",
  },
  {
    path: "/blocks/stats?count=N&before=H",
    what: "Per-block figures for charts, oldest first: time, interval, difficulty bits, estimated hashrate, transactions and size. Up to 720 blocks, ending before H (default: the tip).",
    example:
      '{"height":29420,"blocks":[{"height":29419,"timestamp":1797957185,"interval_secs":187,"difficulty_bits":18,…}]}',
  },
  {
    path: "/supply",
    what: `Issued and maximum supply, the premine of block 1 and the next block's subsidy, in atoms (1 ${TICKER} = 1,000,000 atoms).`,
  },
  {
    path: "/supply/total",
    what: `The issued supply in ${TICKER}, as plain text, for listing sites.`,
    example: "5135720.000000",
  },
  {
    path: "/supply/circulating",
    what: `The circulating supply in ${TICKER}, as plain text: what has been issued minus what the published treasury wallets hold. While the node reads the treasury for the first time it answers 503.`,
  },
  {
    path: "/supply/max",
    what: `The most ${TICKER} there will ever be, as plain text.`,
    example: "23000000",
  },
  {
    path: "/mining",
    what: "For mining calculators and pool lists: the next block's difficulty (expected hashes), the hashrate measured over the last 180 blocks, their average time, the block reward and the XMRig algorithm (rx/0).",
    example:
      '{"difficulty":65536,"difficulty_bits":16,"network_hashrate_hps":561,"average_block_secs":118.4,"block_reward_atoms":12000000,"xmrig_algo":"rx/0",…}',
  },
  {
    path: "/treasury",
    what: "The treasury wallets the team publishes with their full view keys: address, view key, balance and latest movements, and the totals held, issued and circulating. 404 on a network without a published treasury.",
  },
  {
    path: "/network/history",
    what: "The explorer node's peers, height and the network's difficulty, sampled every 5 minutes for the last 24 hours.",
  },
  {
    path: "/scan?from=H&count=N",
    what: "Every encrypted output of up to 100 canonical blocks from H, for view-key scanners. Binary (postcard): zoka-pq-pool's scan::ScanPage. ZokaScan's own scanner is that code compiled to WebAssembly.",
  },
  {
    path: "/scan2?from=H&count=N",
    what: "The same pages with each block's parent and the nullifiers of the notes it spent, for light wallets that also send, like the web wallet. Binary (postcard).",
  },
  {
    path: "/address/{short}",
    what: `The ${FULL_NAME} behind ${MAINNET ? "an address" : "a short one"} (${ADDRESS_PREFIX}…), if the explorer node's directory has it.`,
  },
  {
    path: "/checkpoint",
    what: "The latest checkpoint, signed by two of the network's three authority keys (Ed25519 and ML-DSA-65).",
  },
  {
    path: "/transactions/{txid}",
    what: "Where a payment is: pending in the explorer node's mempool, or confirmed, with its block. A node with a transaction index finds it at any height; without one, in its last 720 blocks (about a day). Nothing about who paid whom or how much.",
    example:
      '{"txid":"0f8a8e7c…","status":"confirmed","height":10642,"block_hash":"644f6a99…","confirmations":673}',
  },
  {
    method: "POST",
    path: "/transactions",
    what: "Relays a payment that a wallet already proved (postcard, application/octet-stream) to the node's mempool and its peers. The node checks its STARK like any other: nothing is signed or proved here.",
  },
  {
    method: "POST",
    path: "/address",
    what: 'Publishes a full address with its work stamp ({"address","stamp"}), so its short form resolves on every node.',
  },
];

const ApiDocs = () => (
  <Layout title="API">
    <section className="scan-hero">
      <div className="scan-eyebrow">API</div>
      <h1 className="scan-title">Read the chain from your own code.</h1>
      <p className="scan-lede">
        ZokaScan is a page over a Zoka node's public API: JSON, open to any origin. Everything the explorer shows comes
        from these endpoints, and the web wallet sends its payments through the same API.
      </p>
    </section>

    <div className="scan-card mt-8">
      <dl className="scan-facts">
        <dt>Base URL</dt>
        <dd className="scan-mono">{API_URL}</dd>
        <dt>Methods</dt>
        <dd>
          GET to read, and two POSTs for wallets: relaying a payment they proved themselves and publishing their own
          address. Nothing here holds keys, mines or signs.
        </dd>
        <dt>Rate</dt>
        <dd>
          Reads: 20 requests a second shared by everyone, bursts of 40; scan pages, one a second after a burst of ten.
          Writes: a payment every 3 seconds for everyone and every 20 per client; an address every 5 seconds, and one a
          minute per client.{" "}
          <span className="scan-muted">A busy node answers 429 with Retry-After: wait and ask again.</span>
        </dd>
        <dt>Caching</dt>
        <dd>
          Full scan pages (<span className="scan-mono">/scan</span>, <span className="scan-mono">/scan2</span>) under
          the latest checkpoint never change and are served as immutable; block summaries (whose{" "}
          <span className="scan-mono">confirmations</span> field changes) cache for 60 seconds, and the rest for a few
          seconds.
        </dd>
        <dt>Source</dt>
        <dd>
          <span className="scan-mono">quantic-pq-node serve --public-api</span>{" "}
          <span className="scan-muted">· run your own: any node can serve it.</span>
        </dd>
      </dl>
    </div>

    <h2 className="scan-heading">Endpoints</h2>
    <div className="scan-endpoints">
      {ENDPOINTS.map((endpoint) => (
        <article key={`${endpoint.method ?? "GET"} ${endpoint.path}`} className="scan-card scan-endpoint">
          <div className="scan-endpoint-path">
            <span className="scan-chip">{endpoint.method ?? "GET"}</span>
            <code className="scan-mono">{endpoint.path}</code>
          </div>
          <p>{endpoint.what}</p>
          {endpoint.example && <pre className="scan-code">{endpoint.example}</pre>}
        </article>
      ))}
    </div>

    <h2 className="scan-heading">Example</h2>
    <pre className="scan-code">{`curl ${API_URL}/status
curl ${API_URL}/blocks/10642/summary
curl "${API_URL}/blocks/stats?count=30"
curl ${API_URL}/supply/total
curl ${API_URL}/mining`}</pre>
    <p className="scan-note">
      <strong>What the API cannot tell.</strong> Balances and who paid whom: the chain does not say. A wallet's own
      balance is found with its view key, opened where the key is (see My wallet). The explorer's code is at{" "}
      <a className="scan-link" href={EXPLORER_REPO} target="_blank" rel="noopener noreferrer">
        {EXPLORER_REPO.replace("https://", "")}
      </a>
      .
    </p>
  </Layout>
);

export default ApiDocs;
