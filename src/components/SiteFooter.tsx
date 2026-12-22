import { Github, MessageCircle } from "lucide-react";
import {
  DISCORD,
  EXPLORER_REPO,
  FAUCET_URL,
  GITHUB_ORG,
  MAINNET,
  NETWORK_LABEL,
  POOL_URL,
  WALLET_URL,
  X_URL,
  ZOKA_SITE,
  ZSILENT_RELEASES,
} from "@/lib/config";

// The pattern of every Zoka Quantic site: the site and its network, the other
// sites in the order of zoka.network's Ecosystem menu, then the same networks
// and marks as the footer of zoka.network.
const SiteFooter = () => (
  <footer className="scan-footer">
    <div className="scan-footer-inner">
      <span>ZokaScan · {NETWORK_LABEL}{!MAINNET && " · test coins only"}</span>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <a href={ZOKA_SITE} target="_blank" rel="noopener noreferrer">
          zoka.network ↗
        </a>
        {WALLET_URL && (
          <a href={WALLET_URL} target="_blank" rel="noopener noreferrer">
            Web wallet ↗
          </a>
        )}
        {POOL_URL && (
          <a href={POOL_URL} target="_blank" rel="noopener noreferrer">
            Mining pool ↗
          </a>
        )}
        {FAUCET_URL && (
          <a href={FAUCET_URL} target="_blank" rel="noopener noreferrer">
            Faucet ↗
          </a>
        )}
        <a href={ZSILENT_RELEASES} target="_blank" rel="noopener noreferrer">
          ZSilent ↗
        </a>
        <a href={EXPLORER_REPO} target="_blank" rel="noopener noreferrer">
          Source code ↗
        </a>
      </div>
      <div className="scan-socials">
        <a href={GITHUB_ORG} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="scan-social">
          <Github size={18} strokeWidth={1.5} />
        </a>
        <a href={X_URL} target="_blank" rel="noopener noreferrer" aria-label="X / Twitter" className="scan-social">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 3h4.5L20 21h-4.5L4 3Z" stroke="currentColor" strokeWidth="1.4" />
            <path d="m20 3-7 8M4 21l7-8" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </a>
        <a href={DISCORD} target="_blank" rel="noopener noreferrer" aria-label="Discord" className="scan-social">
          <MessageCircle size={18} strokeWidth={1.5} />
        </a>
      </div>
    </div>
  </footer>
);

export default SiteFooter;
