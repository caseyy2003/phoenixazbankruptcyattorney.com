// Server-only entry point: county data is returned for just the selected state.
import oldExpenses from '../../data/means-test/20251101-expenses.json';
import newExpenses from '../../data/means-test/20260715-expenses.json';
import { getMedianForState } from './medianRepository';

const EXPENSE_TABLES = { '20251101': oldExpenses, '20260715': newExpenses };

export function getStandardsForState(state, filingDate) {
  const median = getMedianForState(state, filingDate);
  if (!median || state === 'District of Columbia') return null;
  const { period } = median;
  const expenses = EXPENSE_TABLES[period.expenses];
  if (!expenses) return null;
  const { counties, ...national } = expenses;
  return {
    state, filingDate, period, ...national,
    median: median.median, medianAdditionalPerson: median.medianAdditionalPerson,
    counties: counties[state] || [],
    housingAvailable: Boolean(counties[state]),
    sourceBase: `https://www.justice.gov/ust/eo/bapcpa/${period.package}/bci_data/`,
  };
}

