import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Copy from "@/components/Copy";
import Layout from "@/components/Layout";
import { api, ApiError } from "@/lib/api";
import { readAddress } from "@/lib/address";
import { FULL_NAME, MAINNET, TICKER } from "@/lib/config";
import { formatInteger, formatZka, shortHash } from "@/lib/format";
import type {
  TreasuryMovement,
  TreasuryReport,
  TreasuryWallet,
} from "@/lib/types";
import { DEVELOPMENT, developmentSchedule } from "@/lib/schedule";
import { handOver } from "@/lib/viewkey";

const absent = (error: unknown) =>
  error instanceof ApiError && error.status === 404;

const day = (seconds: number) =>
  new Date(seconds * 1000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export const DevelopmentSchedule = ({
  balance,
  opening,
  now,
}: {
  balance: number;
  opening: number;
  now: number;
}) => {
  const schedule = developmentSchedule(balance, opening, now);
  return (
    <>
      <h2 className="scan-heading">Development's schedule</h2>
      <div className="scan-card">
        <dl className="scan-facts">
          <dt>Opened</dt>
          <dd>
            {day(opening)}{" "}
            <span className="scan-muted">· the time of block #2</span>
          </dd>
          <dt>Monthly steps due</dt>
          <dd>
            {schedule.months} of {DEVELOPMENT.steps}
            {schedule.next !== null && (
              <span className="scan-muted">
                {" "}
                · the next, {formatZka(DEVELOPMENT.step)} {TICKER}, on{" "}
                {day(schedule.next)}
              </span>
            )}
          </dd>
          <dt>Allowed by now</dt>
          <dd>
            {formatZka(schedule.allowed)} {TICKER}{" "}
            <span className="scan-muted">
              · 500,000 at launch and the steps due
            </span>
          </dd>
          <dt>Released</dt>
          <dd>
            {formatZka(schedule.released)} {TICKER}{" "}
            <span className="scan-muted">
              · what left Development beyond 2,500,000, fees included
            </span>
          </dd>
          <dt>Standing</dt>
          <dd>
            {schedule.ahead > 0 ? (
              <span className="scan-chip">
                Ahead of the schedule by {formatZka(schedule.ahead)} {TICKER}
              </span>
            ) : (
              <span className="scan-chip scan-chip-pink">
                Within the schedule
              </span>
            )}
          </dd>
        </dl>
      </div>
    </>
  );
};

const Figure = ({
  label,
  atoms,
  hint,
}: {
  label: string;
  atoms: number;
  hint?: string;
}) => (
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
    return {
      kind: movement.coinbase ? "Mined" : "Received",
      atoms: movement.atoms,
      fee: 0,
    };
  }
  const fee = movement.fee_atoms ?? 0;
  return {
    kind: "Sent",
    atoms: -((movement.paid_atoms ?? movement.atoms) + fee),
    fee,
  };
}

export const TreasuryWalletCard = ({ wallet }: { wallet: TreasuryWallet }) => {
  const navigate = useNavigate();
  // On the mainnet the node gives the full payment key (ZQKEY…, 1,761
  // characters); the address people share is the ZQ… of 63 inside it, read
  // with the node's own code. The full key stays one click away.
  const [short, setShort] = useState("");
  useEffect(() => {
    if (!MAINNET) return;
    let live = true;
    readAddress(wallet.address)
      .then((reading) => {
        if (live && reading.kind === "full") setShort(reading.short);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [wallet.address]);
  const check = () => {
    handOver(wallet.view_key);
    navigate("/wallet");
  };
  // A payment's change comes back to the wallet in the same transaction: the
  // wallet only shows it here as the part of "sent" that did not leave.
  const movements = wallet.recent.filter(
    (movement) =>
      movement.direction === "out" ||
      !wallet.recent.some(
        (other) => other.direction === "out" && other.txid === movement.txid,
      ),
  );

  return (
    <section className="mt-10" aria-label={wallet.label}>
      <h2 className="scan-heading">{wallet.label}</h2>
      {wallet.note && <p className="scan-lede">{wallet.note}</p>}
      <div className="scan-stats">
        <Figure
          label="Balance"
          atoms={wallet.balance_atoms}
          hint="What this wallet holds now"
        />
        <Figure
          label="Received"
          atoms={wallet.received_atoms - wallet.change_atoms}
          hint="Everything that came in"
        />
        <Figure
          label="Sent"
          atoms={wallet.sent_atoms - wallet.change_atoms}
          hint="Everything that left, fees included"
        />
        <div className="scan-stat">
          <div className="scan-label">Movements</div>
          <div className="scan-stat-value">
            {formatInteger(movements.length)}
          </div>
          <div className="scan-stat-hint">The latest, newest first</div>
        </div>
      </div>
      <div className="scan-card mt-6">
        <dl className="scan-facts">
          <dt>Address</dt>
          <dd className="scan-mono break-all">
            <Link className="scan-link" to={`/address/${short || wallet.address}`}>
              {short || wallet.address}
            </Link>
            <Copy value={short || wallet.address} label="Copy the address" />
            {short && (
              <details className="scan-fold mt-2">
                <summary>The {FULL_NAME}</summary>
                <div className="mt-2">
                  {wallet.address}
                  <Copy value={wallet.address} label={`Copy the ${FULL_NAME}`} />
                </div>
              </details>
            )}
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
          {wallet.sees_every_spend && (
            <>
              <dt>Spends</dt>
              <dd>
                Every spend of this wallet shows here. The view key carries
                the nullifier key, so a payment out is found by the notes it
                spends, even when it leaves no record for this key.
              </dd>
            </>
          )}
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
                    <Link
                      className="scan-link"
                      to={`/block/${movement.height}`}
                    >
                      #{formatInteger(movement.height)}
                    </Link>
                  </td>
                  <td>
                    <span
                      className={`scan-chip ${row.kind === "Sent" ? "" : "scan-chip-pink"}`}
                    >
                      {row.kind}
                    </span>
                    {movement.declared === false && (
                      <span
                        className="scan-chip ml-2"
                        title="Found by the notes it spent: the payment left no record for this view key"
                      >
                        Undeclared
                      </span>
                    )}
                  </td>
                  <td className="num">
                    {row.atoms < 0 ? "−" : "+"}
                    {formatZka(Math.abs(row.atoms))} {TICKER}
                  </td>
                  <td className="num scan-muted">
                    {row.fee ? formatZka(row.fee) : "—"}
                  </td>
                  <td className="scan-mono">
                    <Link
                      className="scan-link"
                      to={`/tx/${movement.txid}?block=${movement.height}`}
                    >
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

export const TreasuryView = ({
  report,
  opening,
}: {
  report: TreasuryReport;
  opening?: number;
}) => {
  const development = report.wallets.find(
    (wallet) => wallet.label === DEVELOPMENT.label,
  );
  return (
    <>
      {report.scanning && (
        <p className="scan-notice" role="status">
          The explorer's node is still reading the treasury: the figures grow
          until it reaches the chain's tip.
        </p>
      )}
      <div className="scan-stats">
        <Figure
          label="Held by the treasury"
          atoms={report.held_atoms}
          hint="The sum of the wallets below"
        />
        <Figure
          label="Circulating"
          atoms={report.circulating_atoms}
          hint="Issued minus what the treasury holds"
        />
        <Figure
          label="Issued"
          atoms={report.issued_atoms}
          hint="Premine and every block's reward"
        />
        <div className="scan-stat">
          <div className="scan-label">Read up to</div>
          <div className="scan-stat-value">
            <Link className="scan-link" to={`/block/${report.height}`}>
              #{formatInteger(report.height)}
            </Link>
          </div>
          <div className="scan-stat-hint">
            {report.depth} blocks behind the tip, so a reorganization rarely
            moves it
          </div>
        </div>
      </div>
      {development && opening !== undefined && (
        <DevelopmentSchedule
          balance={development.balance_atoms}
          opening={opening}
          now={Date.now() / 1000}
        />
      )}
      {report.wallets.map((wallet) => (
        <TreasuryWalletCard key={wallet.address} wallet={wallet} />
      ))}
    </>
  );
};

const Treasury = () => {
  const treasury = useQuery({
    queryKey: ["treasury"],
    queryFn: api.treasury,
    refetchInterval: 60_000,
    retry: (count, error) => !absent(error) && count < 2,
  });
  // Development's schedule counts from the opening: the time of block 2.
  const opening = useQuery({
    queryKey: ["block", "2"],
    queryFn: () => api.block("2"),
    enabled: Boolean(treasury.data && treasury.data.height >= 2),
    staleTime: Infinity,
  });

  return (
    <Layout title="Treasury">
      <section className="scan-hero">
        <div className="scan-eyebrow">Treasury</div>
        <h1 className="scan-title">The premine, in the open.</h1>
        <p className="scan-lede">
          Block 1 issued the premine. It sits in the wallets below, and their
          full view keys are published here: this explorer's node reads them as
          the chain grows, and anyone can read them too. Every coin in, every
          coin out and the balance. A view key cannot spend.
        </p>
      </section>

      {treasury.data && (
        <TreasuryView
          report={treasury.data}
          opening={opening.data?.timestamp}
        />
      )}
      {treasury.isPending && (
        <p className="scan-muted mt-10">Loading the treasury…</p>
      )}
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
              · 500,000 free from block 2 to pay for the work; the other
              2,000,000 released in 24 monthly steps of 83,333.33
            </span>
          </dd>
          <dt>Liquidity</dt>
          <dd>
            1,500,000 {TICKER}, 30 %{" "}
            <span className="scan-muted">· markets on exchanges</span>
          </dd>
          <dt>Community</dt>
          <dd>
            1,000,000 {TICKER}, 20 %{" "}
            <span className="scan-muted">
              · rewards for finding bugs, grants and contributors
            </span>
          </dd>
        </dl>
      </div>
      <p className="scan-note">
        <strong>How to check it.</strong> Press Check it yourself, or paste a
        key into My wallet: the wallet is read in your browser, from the same
        pages every visitor downloads. A payment out shows the amount and the
        fee; the view key does not show who received it.
      </p>
      <p className="scan-note">
        <strong>Circulating supply.</strong> What has been issued minus what
        these wallets hold. When the treasury pays someone, those coins start to
        circulate.
      </p>
    </Layout>
  );
};

export default Treasury;
