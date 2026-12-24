import { getMedianForState, MEDIAN_VERIFIED_AS_OF } from './medianRepository';
import { getDatedMedianIncome } from './irsStandardsData';

export const HOUSEHOLD_SIZES = Array.from({ length: 15 }, (_, idx) => idx + 1);

export function getStateMedianIncome(state, householdSize, filingDate = MEDIAN_VERIFIED_AS_OF) {
  return getDatedMedianIncome(householdSize, getMedianForState(state, filingDate));
}
