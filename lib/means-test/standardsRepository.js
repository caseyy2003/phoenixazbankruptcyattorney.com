// Server-only entry point: county data is returned for just the selected state.
import oldExpenses from '../../data/means-test/20251101-expenses.json';
import newExpenses from '../../data/means-test/20260715-expenses.json';
import oldMedian from '../../data/means-test/20251101-median.json';
import newMedian from '../../data/means-test/20260401-median.json';
import decemberMedian from '../../data/means-test/20261201-median.json';
import { getTablePeriod } from './tablePeriods';

const MEDIAN_TABLES = { '20251101': oldMedian, '20260401': newMedian, '20261201': decemberMedian };
const EXPENSE_TABLES = { '20251101': oldExpenses, '20260715': newExpenses };

export function getStandardsForState(state, filingDate) {
  const period = getTablePeriod(filingDate);
  if (!period) return null;
  const median = MEDIAN_TABLES[period.median];
  const expenses = EXPENSE_TABLES[period.expenses];
  if (!median || !expenses) return null;
  if (!Object.prototype.hasOwnProperty.call(median.values, state)) return null;
  const { counties, ...national } = expenses;
  return {
    state, filingDate, period, ...national,
    median: median.values[state], medianAdditionalPerson: median.additionalPerson,
    counties: counties[state] || [],
    housingAvailable: Boolean(counties[state]),
    sourceBase: `https://www.justice.gov/ust/eo/bapcpa/${period.package}/bci_data/`,
  };
}
