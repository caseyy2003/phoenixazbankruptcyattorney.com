import { CURRENT_MEDIAN_PERIOD, CURRENT_MEDIAN_TABLE, MEDIAN_STATES } from './medianRepository';

// Keep the original exports for callers that need the current schedule.
// Historical calculations must select their table by filing date.
export const MEDIAN_INCOME_EFFECTIVE_DATE = CURRENT_MEDIAN_PERIOD.medianEffective;
export const ADDITIONAL_HOUSEHOLD_MEMBER_AMOUNT = CURRENT_MEDIAN_TABLE.additionalPerson;
export const STATE_MEDIAN_INCOME = CURRENT_MEDIAN_TABLE.values;

// The Chapter 7 expense packages include counties for the 50 states only.
export const STATES = MEDIAN_STATES.filter(state => state !== 'District of Columbia');
