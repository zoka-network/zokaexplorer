import { readFileSync, writeFileSync } from "fs";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

const rpcProxyTarget = process.env.VITE_RPC_PROXY_TARGET;

/** The testnet node's API: the one origin public/_headers lets the page reach. */
const TESTNET_API = "https://api.zokascan.cc";

/**
 * A mainnet build (VITE_ZOKA_NETWORK=mainnet) needs its node's API, given at
 * build time: there is no default to fall back to, so a forgotten variable
 * stops the build instead of shipping an explorer that reads the testnet. Its
 * _headers let the page reach that API instead of the testnet's.
 */
function network(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const mainnet = env.VITE_ZOKA_NETWORK === "mainnet";
  const api = (env.VITE_API_URL ?? "").trim().replace(/\/+$/, "");
  return {
    name: "zoka-network",
    apply: "build",
    configResolved() {
      if (mainnet && !/^https:\/\/[a-z0-9.-]+(:\d+)?(\/.*)?$/i.test(api)) {
        throw new Error(`A mainnet build needs VITE_API_URL=https://… (got "${api}")`);
      }
    },
    writeBundle(options) {
      if (!mainnet || !options.dir) return;
      const file = `${options.dir}/_headers`;
      const headers = readFileSync(file, "utf8");
      if (!headers.includes(TESTNET_API)) throw new Error("public/_headers no longer names the testnet API");
      writeFileSync(file, headers.split(TESTNET_API).join(new URL(api).origin));
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
    proxy: rpcProxyTarget
      ? {
          "/rpc": {
            target: rpcProxyTarget,
            rewrite: (path) => path.replace(/^\/rpc/, ""),
            changeOrigin: true,
            secure: true,
          },
        }
      : undefined,
  },
  plugins: [react(), mode === "development" && componentTagger(), network(mode)].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
}));
