import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import Copy from "@/components/Copy";
import Layout from "@/components/Layout";
import { api, ApiError } from "@/lib/api";
import { TICKER } from "@/lib/config";
import { formatInteger, formatZka, shortHash } from "@/lib/format";
import type { TreasuryMovement, TreasuryReport, TreasuryWallet } from "@/lib/types";
import { handOver } from "@/lib/viewkey";

const absent = (error: unknown) => error instanceof ApiError && error.status === 404;

const Figure = ({ label, atoms, hint }: { label: string; atoms: number; hint?: string }) => (
  <div className="scan-stat">
    <div className="scan-label">{label}</div>
    <div className="scan-stat-value">
      {formatZka(atoms)} {TICKER}
    </div>
    {hint && <div className="scan-stat-hint">{hint}</div>}
  </div>
);

// What a movement did to the wallet: a payment out counts what left it
// (paid plus fee), not the change that came back in the same transaction.
function describe(movement: TreasuryMovement) {
  if (movement.direction === "in") {
    return { kind: movement.coinbase ? "Mined" : "Received", atoms: movement.atoms, fee: 0 };
  }
  const fee = movement.fee_atoms ?? 0;
  return { kind: "Sent", atoms: -((movement.paid_atoms ?? movement.atoms) + fee), fee };
}

export const TreasuryWalletCard = ({ wallet }: { wallet: TreasuryWallet }) => {
  const navigate = useNavigate();
  const check = () => {
    handOver(wallet.view_key);
    navigate("/wallet");
  };
  // A payment's change comes back to the wallet in the same transaction: the
  // wallet only shows it here as the part of "sent" that did not leave.
  const movements = wallet.recent.filter(
    (movement) =>
      movement.direction === "out" ||
      !wallet.recent.some((other) => other.direction === "out" && other.txid === movement.txid),
  );

  return (
    <section className="mt-10" aria-label={wallet.label}>
      <h2 className="scan-heading">{wallet.label}</h2>
      {wallet.note && <p className="scan-lede">{wallet.note}</p>}
      <div className="scan-stats">
        <Figure label="Balance" atoms={wallet.balance_atoms} hint="What this wallet holds now" />
        <Figure label="Received" atoms={wallet.received_atoms - wallet.change_atoms} hint="Everything that came in" />
        <Figure
          label="Sent"
          atoms={wallet.sent_atoms - wallet.change_atoms}
          hint="Everything that left, fees included"
        />
        <div className="scan-stat">
          <div className="scan-label">Movements</div>
          <div className="scan-stat-value">{formatInteger(movements.length)}</div>
          <div className="scan-stat-hint">The latest, newest first</div>
        </div>
      </div>
      <div className="scan-card mt-6">
        <dl className="scan-facts">
          <dt>Address</dt>
          <dd className="scan-mono break-all">
            <Link className="scan-link" to={`/address/${wallet.address}`}>
              {wallet.address}
            </Link>
            <Copy value={wallet.address} label="Copy the address" />
          </dd>
          <dt>Full view key</dt>
          <dd className="scan-mono break-all">
            {wallet.view_key}
            <Copy value={wallet.view_key} label="Copy the view key" />
            <div className="mt-3">
              <button type="button" className="scan-button" onClick={check}>
                Check it yourself
              </button>
            </div>
          </dd>
        </dl>
      </div>
      <div className="scan-card scan-scroll mt-6">
        <table className="scan-table">
          <thead>
            <tr>
              <th>Block</th>
              <th>Type</th>
              <th className="num">Amount</th>
              <th className="num">Fee</th>
              <th>Transaction</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((movement, index) => {
              const row = describe(movement);
              return (
                <tr key={`${movement.txid}-${index}`}>
                  <td>
                    <Link className="scan-link" to={`/block/${movement.height}`}>
                      #{formatInteger(movement.height)}
                    </Link>
                  </td>
                  <td>
                    <span className={`scan-chip ${row.kind === "Sent" ? "" : "scan-chip-pink"}`}>{row.kind}</span>
                  </td>
                  <td className="num">
                    {row.atoms < 0 ? "−" : "+"}
                    {formatZka(Math.abs(row.atoms))} {TICKER}
                  </td>
                  <td className="num scan-muted">{row.fee ? formatZka(row.fee) : "—"}</td>
                  <td className="scan-mono">
                    <Link className="scan-link" to={`/tx/${movement.txid}?block=${movement.height}`}>
                      {shortHash(movement.txid)}
                    </Link>
                  </td>
                </tr>
              );
            })}
            {!movements.length && (
              <tr>
                <td colSpan={5} className="scan-muted">
                  No movements yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export const TreasuryView = ({ report }: { report: TreasuryReport }) => (
  <>
    {report.scanning && (
      <p className="scan-notice" role="status">
        The explorer's node is still reading the treasury: the figures grow until it reaches the chain's tip.
      </p>
    )}
    <div className="scan-stats">
      <Figure label="Held by the treasury" atoms={report.held_atoms} hint="The sum of the wallets below" />
      <Figure label="Circulating" atoms={report.circulating_atoms} hint="Issued minus what the treasury holds" />
      <Figure label="Issued" atoms={report.issued_atoms} hint="Premine and every block's reward" />
      <div className="scan-stat">
        <div className="scan-label">Read up to</div>
        <div className="scan-stat-value">
          <Link className="scan-link" to={`/block/${report.height}`}>
            #{formatInteger(report.height)}
          </Link>
        </div>
        <div className="scan-stat-hint">{report.depth} blocks behind the tip, so a reorganization rarely moves it</div>
      </div>
    </div>
    {report.wallets.map((wallet) => (
      <TreasuryWalletCard key={wallet.address} wallet={wallet} />
    ))}
  </>
);

const Treasury = () => {
  const treasury = useQuery({
    queryKey: ["treasury"],
    queryFn: api.treasury,
    refetchInterval: 60_000,
    retry: (count, error) => !absent(error) && count < 2,
  });

  return (
    <Layout title="Treasury">
      <section className="scan-hero">
        <div className="scan-eyebrow">Treasury</div>
        <h1 className="scan-title">The premine, in the open.</h1>
        <p className="scan-lede">
          Block 1 issued the premine. It sits in the wallets below, and their full view keys are published here: this
          explorer's node reads them as the chain grows, and anyone can read them too. Every coin in, every coin out
          and the balance. A view key cannot spend.
        </p>
      </section>

      {treasury.data && <TreasuryView report={treasury.data} />}
      {treasury.isPending && <p className="scan-muted mt-10">Loading the treasury…</p>}
      {treasury.error && (
        <p className="scan-notice mt-10">
          {absent(treasury.error)
            ? "This network has no published treasury."
            : "The explorer API does not answer right now. Try again in a minute."}
        </p>
      )}

      <h2 className="scan-heading">How the premine is used</h2>
      <div className="scan-card">
        <dl className="scan-facts">
          <dt>Development</dt>
          <dd>
            2,500,000 {TICKER}, 50 %{" "}
            <span className="scan-muted">
              · 500,000 free from block 2 to pay for the work; the other 2,000,000 released in 24 monthly steps of
              83,333.33
            </span>
          </dd>
          <dt>Liquidity</dt>
          <dd>
            1,500,000 {TICKER}, 30 % <span className="scan-muted">· markets on exchanges</span>
          </dd>
          <dt>Community</dt>
          <dd>
            1,000,000 {TICKER}, 20 % <span className="scan-muted">· rewards for finding bugs, grants and contributors</span>
          </dd>
        </dl>
      </div>
      <p className="scan-note">
        <strong>How to check it.</strong> Press Check it yourself, or paste a key into My wallet: the wallet is read in
        your browser, from the same pages every visitor downloads. A payment out shows the amount and the fee; the view
        key does not show who received it.
      </p>
      <p className="scan-note">
        <strong>Circulating supply.</strong> What has been issued minus what these wallets hold. When the treasury pays
        someone, those coins start to circulate.
      </p>
    </Layout>
  );
};

export default Treasury;
