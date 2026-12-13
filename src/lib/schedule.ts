import { ATOMS_PER_ZKA } from "./config";

// The published commitment for Development (D10 and D11 of the mainnet
// sheet): of its 2,500,000, 500,000 are free at launch and the other
// 2,000,000 are released in 24 monthly steps of 83,333.33. Releases are what
// leaves the wallet beyond the other two treasury wallets' shares.
export const DEVELOPMENT = {
  label: "Development",
  share: 2_500_000 * ATOMS_PER_ZKA,
  upfront: 500_000 * ATOMS_PER_ZKA,
  step: 83_333_330_000,
  steps: 24,
};
// Fees of the payments that release it: a margin, not part of the promise.
const FEE_MARGIN = ATOMS_PER_ZKA;

/** `seconds` plus `months` calendar months, in UTC; the 31st falls on the month's last day. */
export function addMonths(seconds: number, months: number): number {
  const date = new Date(seconds * 1000);
  const month = date.getUTCMonth() + months;
  const last = new Date(
    Date.UTC(date.getUTCFullYear(), month + 1, 0),
  ).getUTCDate();
  return (
    Date.UTC(
      date.getUTCFullYear(),
      month,
      Math.min(date.getUTCDate(), last),
      date.getUTCHours(),
      date.getUTCMinutes(),
      date.getUTCSeconds(),
    ) / 1000
  );
}

/** Where Development stands against its schedule, `now` seconds after an opening at `opening`. */
export function developmentSchedule(
  balance: number,
  opening: number,
  now: number,
) {
  let months = 0;
  while (months < DEVELOPMENT.steps && addMonths(opening, months + 1) <= now)
    months += 1;
  const allowed =
    months === DEVELOPMENT.steps
      ? DEVELOPMENT.share
      : DEVELOPMENT.upfront + months * DEVELOPMENT.step;
  const released = Math.max(0, DEVELOPMENT.share - balance);
  return {
    months,
    allowed,
    released,
    ahead: Math.max(0, released - allowed - FEE_MARGIN),
    next: months < DEVELOPMENT.steps ? addMonths(opening, months + 1) : null,
  };
}
