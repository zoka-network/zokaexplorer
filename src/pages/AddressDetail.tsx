import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import Copy from "@/components/Copy";
import Layout from "@/components/Layout";
import { ZokaIdCard } from "@/components/ZokaId";
import { readAddress } from "@/lib/address";
import { api, ApiError } from "@/lib/api";
import { ADDRESS_NAME, FULL_NAME, MAINNET, NETWORK_LABEL, ZSILENT_RELEASES } from "@/lib/config";

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// A short address resolves to the full one that wallets pay. Balances and
// history are not on the chain to show: payments are sealed for the recipient.
// On the mainnet the page first reads the address here (the scan
// WebAssembly): a wallet's own and an exchange's deposit address look alike,
// and only the first is in the nodes' directory.
const AddressDetail = () => {
  const { address = "" } = useParams();
  const reading = useQuery({
    queryKey: ["reading", address],
    queryFn: () => readAddress(address),
    enabled: MAINNET,
    staleTime: Infinity,
    retry: false,
  });
  const kind = MAINNET ? reading.data?.kind : "short";
  const lookup = useQuery({
    queryKey: ["address", address],
    queryFn: () => api.address(address),
    enabled: kind === "short",
    retry: false,
  });
  const status = lookup.error instanceof ApiError ? lookup.error.status : 0;
  const wallet = reading.data?.short ?? "";
  // The ID comes from the address itself: it exists even before the directory
  // knows it, but not for text that is not an address.
  const idInput = MAINNET ? reading.data?.idInput ?? "" : status !== 422 ? address : "";

  return (
    <Layout title="Address">
      <section className="scan-hero">
        <div className="scan-eyebrow">{kind === "integrated" ? "Deposit address" : capital(ADDRESS_NAME)}</div>
        <h1 className="scan-title scan-mono" style={{ fontSize: "clamp(16px, 2.4vw, 26px)", letterSpacing: 0 }}>
          {address}
          <Copy value={address} label={`Copy the ${kind === "integrated" ? "deposit address" : ADDRESS_NAME}`} />
        </h1>
        {lookup.data && <p className="scan-lede">Published in the nodes' directory: wallets can pay it.</p>}
        {status === 404 && (
          <p className="scan-notice">
            The explorer node does not know this {ADDRESS_NAME}. Its owner has to connect their wallet so it gets
            published; until then, only the {FULL_NAME} can be paid.
          </p>
        )}
        {(status === 422 || (MAINNET && reading.isSuccess && !kind)) && (
          <p className="scan-notice">
            This is not {MAINNET ? "an address" : "a short address"} of {NETWORK_LABEL}.
          </p>
        )}
        {kind === "integrated" && (
          <p className="scan-notice">
            An exchange's deposit address: the address of its wallet,{" "}
            <Link className="scan-link scan-mono" to={`/address/${wallet}`}>
              {wallet}
            </Link>
            , with customer code {reading.data?.tag}. Payments to it are private like any other, so the explorer
            cannot list them; the exchange sees them in its own wallet.
          </p>
        )}
        {kind === "full" && (
          <p className="scan-notice">
            That is a {FULL_NAME}. Its address, the one wallets show and share, is{" "}
            <Link className="scan-link scan-mono" to={`/address/${wallet}`}>
              {wallet}
            </Link>
            .
          </p>
        )}
        {(lookup.isError || reading.isError) && status !== 404 && status !== 422 && (
          <p className="scan-notice">The explorer API does not answer right now.</p>
        )}
      </section>

      {idInput && <ZokaIdCard input={idInput} />}

      {lookup.data && (
        <div className="scan-card mt-8">
          <div className="scan-card-head">
            <span className="scan-label">{capital(FULL_NAME)}</span>
            <Copy value={lookup.data.address} label={`Copy the ${FULL_NAME}`} />
          </div>
          <p className="scan-mono p-5 leading-relaxed text-[#cfc7d3]">{lookup.data.address}</p>
        </div>
      )}

      <p className="scan-note">
        <strong>No public balance, no public history.</strong> A Zoka Quantic payment is a note sealed for its
        recipient with X-Wing, and the chain never says which address received it. Only the wallet's keys find its
        payments: its owner can read them in{" "}
        <a className="scan-link" href={ZSILENT_RELEASES} target="_blank" rel="noopener noreferrer">
          ZSilent
        </a>{" "}
        or, with the wallet's view key, in{" "}
        <Link className="scan-link" to="/wallet">
          My wallet
        </Link>
        , inside the browser.
      </p>
    </Layout>
  );
};

export default AddressDetail;
