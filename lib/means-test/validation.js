import { getDateCoverageMessage } from './tablePeriods';
import { isBlankNumericInput, parseFormattedNumber } from './numberFormatting';

function isEmpty(value) {
  return isBlankNumericInput(value);
}

function isNegative(value) {
  const raw = String(value ?? '').trim();
  return raw.startsWith('-') || parseFormattedNumber(value) < 0;
}

export function validateScreeningStep(form) {
  const errors = {};

  if (isEmpty(form.state)) errors.state = 'Select your filing state.';
  const count = Number(form.householdSize);
  if (!Number.isInteger(count) || count < (form.filingType === 'joint' ? 2 : 1) || count > 16) {
    errors.householdSize = 'Select a valid number of people, including both filers for a joint case.';
  }
  if (isEmpty(form.filingType)) errors.filingType = 'Select filing type.';
  if (isEmpty(form.residenceOwnership)) errors.residenceOwnership = 'Select whether you own or rent.';
  if (isEmpty(form.debtsPrimarilyConsumer)) {
    errors.debtsPrimarilyConsumer = 'Select whether debts are primarily consumer debts.';
  }
  const dateError = getDateCoverageMessage(form.filingDate);
  if (dateError) errors.filingDate = dateError;

  return errors;
}

export function validateExpenseHousehold(form) {
  const errors = {};
  const count = Number(form.expensePeople);
  if (!Number.isInteger(count) || count < (form.filingType === 'joint' ? 2 : 1) || count > 16) {
    errors.expensePeople = 'Select a valid number of people, including both filers for a joint case.';
  }
  const older = Number(form.age65OrOlder);
  if (isEmpty(form.age65OrOlder) || !Number.isInteger(older) || older < 0 || older > count) {
    errors.age65OrOlder = 'Select how many of the people counted are age 65 or older.';
  }

  return errors;
}

export function validateIncomeStep(form) {
  const errors = {};

  if (isEmpty(form.debtorAverageIncome)) {
    errors.debtorAverageIncome = 'Enter the debtor average monthly gross income.';
  } else if (isNegative(form.debtorAverageIncome)) {
    errors.debtorAverageIncome = 'Income cannot be negative.';
  } else if (!Number.isFinite(parseFormattedNumber(form.debtorAverageIncome))) {
    errors.debtorAverageIncome = 'Enter a valid amount with no more than two decimal places.';
  }

  if (isEmpty(form.spouseAverageIncome)) {
    errors.spouseAverageIncome = 'Enter spouse/co-debtor average monthly gross income.';
  } else if (isNegative(form.spouseAverageIncome)) {
    errors.spouseAverageIncome = 'Income cannot be negative.';
  } else if (!Number.isFinite(parseFormattedNumber(form.spouseAverageIncome))) {
    errors.spouseAverageIncome = 'Enter a valid amount with no more than two decimal places.';
  }

  if (!isEmpty(form.householdContribution) && isNegative(form.householdContribution)) {
    errors.householdContribution = 'Contribution cannot be negative.';
  } else if (!isEmpty(form.householdContribution) && !Number.isFinite(parseFormattedNumber(form.householdContribution))) {
    errors.householdContribution = 'Enter a valid amount with no more than two decimal places.';
  }

  return errors;
}

export function validateDeductionsStep(form) {
  const errors = {};

  Object.keys(form).forEach((field) => {
    if (isEmpty(form[field])) return;
    if (isNegative(form[field])) {
      errors[field] = 'Deduction amounts must be zero or greater.';
    } else if (!Number.isFinite(parseFormattedNumber(form[field]))) {
      errors[field] = 'Enter a valid amount with no more than two decimal places.';
    }
  });

  return errors;
}
