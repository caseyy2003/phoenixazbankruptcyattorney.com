// Shared filing-date median tables, without the large county expense packages.
// Update these imports and tablePeriods together when DOJ publishes a successor.
import oldMedian from '../../data/means-test/20251101-median.json';
import newMedian from '../../data/means-test/20260401-median.json';
import decemberMedian from '../../data/means-test/20261201-median.json';
import { getTablePeriod, VERIFIED_AS_OF } from './tablePeriods';

const MEDIAN_TABLES = { '20251101': oldMedian, '20260401': newMedian, '20261201': decemberMedian };
export const MEDIAN_VERIFIED_AS_OF = VERIFIED_AS_OF;
export const CURRENT_MEDIAN_PERIOD = getTablePeriod(MEDIAN_VERIFIED_AS_OF);
export const CURRENT_MEDIAN_TABLE = MEDIAN_TABLES[CURRENT_MEDIAN_PERIOD.median];
export const MEDIAN_STATES = Object.keys(CURRENT_MEDIAN_TABLE.values).sort();

export function getMedianForState(state, filingDate) {
  const period = getTablePeriod(filingDate);
  if (!period) return null;
  const table = MEDIAN_TABLES[period.median];
  if (!table || !Object.hasOwn(table.values, state)) return null;
  return {
    period,
    medianVerifiedAsOf: MEDIAN_VERIFIED_AS_OF,
    medianProvisional: period.provisional,
    median: table.values[state],
    medianAdditionalPerson: table.additionalPerson,
    source: `https://www.justice.gov/ust/eo/bapcpa/${period.median}/bci_data/median_income_table.htm`,
  };
}
