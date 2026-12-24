// Last check of the USTP filing-date schedule and median rows. The expense
// source snapshots have their own provenance in data/means-test/manifest.json.
export const VERIFIED_AS_OF = '2026-12-24';
export const VERIFIED_AS_OF_LABEL = new Date(VERIFIED_AS_OF + 'T00:00:00Z')
  .toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });
export const SUPPORTED_FROM = '2025-11-01';
export const TABLE_PERIODS = [
  { from: '2025-11-01', package: '20251101', median: '20251101', expenses: '20251101', medianEffective: 'November 1, 2025', expenseEffective: 'May 15, 2025' },
  { from: '2026-04-01', package: '20260401', median: '20260401', expenses: '20251101', medianEffective: 'April 1, 2026', expenseEffective: 'May 15, 2025' },
  { from: '2026-07-15', package: '20260715', median: '20260401', expenses: '20260715', medianEffective: 'April 1, 2026', expenseEffective: 'July 15, 2026' },
  { from: '2026-12-01', package: '20261201', median: '20261201', expenses: '20260715', medianEffective: 'December 1, 2026', expenseEffective: 'July 15, 2026' },
];

export function getTablePeriod(filingDate, periods = TABLE_PERIODS) {
  if (typeof filingDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(filingDate)) return null;
  const date = new Date(`${filingDate}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== filingDate) return null;
  const selected = periods.reduce((latest, period) => (
    period.from <= filingDate && (!latest || period.from > latest.from) ? period : latest
  ), null);
  return selected ? { ...selected, verifiedAsOf: VERIFIED_AS_OF, provisional: filingDate > VERIFIED_AS_OF } : null;
}

export function getDateCoverageMessage(filingDate) {
  return getTablePeriod(filingDate) ? '' : 'Enter a valid filing date on or after November 1, 2025. Earlier historical tables are not included. Use the USTP filing-date tables or ask your attorney for an earlier date.';
}

export function getPlanningEstimateMessage(period) {
  return period?.provisional
    ? `Provisional planning estimate using the U.S. Trustee filing schedule and median incomes checked on ${VERIFIED_AS_OF_LABEL}. Tables and legal thresholds may change. Confirm the figures applicable on your actual filing date before relying on this estimate.`
    : '';
}
