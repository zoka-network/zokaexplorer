// GET /scan on zokascan.cc: the node's scan pages (see the node's
// `stark_api::scan_page`) through Cloudflare's cache. A full page under the
// latest checkpoint never changes and the node marks it immutable, so it leaves
// the team's PC once per data center instead of once per visitor. Anything
// else, the last page above all, goes straight through.
//
// The testnet's API unless the Pages project sets ZOKA_API (a mainnet
// explorer reads its own node; its build also points the page there).
const TESTNET_API = "https://api.zokascan.cc";

export async function onRequestGet({ request, waitUntil, env }) {
  const API = (env && env.ZOKA_API) || TESTNET_API;
  const query = new URL(request.url).search;
  const upstream = new Request(`${API}/scan${query}`, {
    headers: { accept: "application/octet-stream" },
  });
  const cache = caches.default;
  const hit = await cache.match(upstream);
  if (hit) return hit;
  const response = await fetch(upstream);
  if (response.ok && (response.headers.get("cache-control") || "").includes("immutable")) {
    waitUntil(cache.put(upstream, response.clone()));
  }
  return response;
}
