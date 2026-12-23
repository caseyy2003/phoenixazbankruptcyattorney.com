// Shared filing-date median tables, without the large county expense packages.
// Update these imports and tablePeriods together when DOJ publishes a successor.
import oldMedian from '../../data/means-test/20251101-median.json';
import newMedian from '../../data/means-test/20260401-median.json';
import decemberMedian from '../../data/means-test/20261201-median.json';
import { getTablePeriod } from './tablePeriods';

const MEDIAN_TABLES = { '20251101': oldMedian, '20260401': newMedian, '20261201': decemberMedian };
// The expense packages cover 50 states. DC median rows are independently verified
// against the DOJ table for each effective date; they do not imply expense coverage.
const DC_MEDIAN = {
  '20251101': [83202, 157259, 157259, 162327],
  '20260401': [85391, 161397, 161397, 166598],
  '20261201': [93268, 168520, 168520, 216163],
};

// The published median data (not county expense data) was rechecked on this date.
export const MEDIAN_VERIFIED_AS_OF = '2026-12-23';
export const MEDIAN_STATES = [...Object.keys(decemberMedian.values), 'District of Columbia'].sort();

export function getMedianForState(state, filingDate) {
  const period = getTablePeriod(filingDate);
  if (!period) return null;
  const table = MEDIAN_TABLES[period.median];
  if (!table) return null;
  const values = state === 'District of Columbia'
    ? DC_MEDIAN[period.median]
    : Object.prototype.hasOwnProperty.call(table.values, state) ? table.values[state] : null;
  if (!values) return null;
  return {
    period,
    medianVerifiedAsOf: MEDIAN_VERIFIED_AS_OF,
    medianProvisional: filingDate > MEDIAN_VERIFIED_AS_OF,
    median: values,
    medianAdditionalPerson: table.additionalPerson,
    source: `https://www.justice.gov/ust/eo/bapcpa/${period.median}/bci_data/median_income_table.htm`,
  };
}
