import { isBlankNumericInput, parseFormattedNumber } from './numberFormatting';

export function toCurrencyNumber(value) {
  // Unentered optional amounts contribute zero; malformed amounts propagate NaN.
  // Required income entries are validated before a result is accepted.
  return isBlankNumericInput(value) ? 0 : parseFormattedNumber(value);
}

export function calculateCurrentMonthlyIncome({
  debtorAverageIncome,
  spouseAverageIncome,
  householdContribution,
}) {
  const debtor = toCurrencyNumber(debtorAverageIncome);
  const spouse = toCurrencyNumber(spouseAverageIncome);
  const contribution = toCurrencyNumber(householdContribution);

  const combinedMonthlyIncome = debtor + spouse + contribution;
  const annualizedCurrentMonthlyIncome = combinedMonthlyIncome * 12;

  return {
    combinedMonthlyIncome,
    annualizedCurrentMonthlyIncome,
  };
}

export function calculateHouseholdSize({ filingType, dependentsCount }) {
  const base = filingType === 'joint' ? 2 : 1;
  const dependents = Math.max(0, Math.floor(toCurrencyNumber(dependentsCount)));
  return base + dependents;
}

export function getAllowedVehicleCount({ claimedVehicleCount, filingType }) {
  const requested = Math.max(0, Math.floor(toCurrencyNumber(claimedVehicleCount)));
  // Estimator policy confirmed by Casey: one vehicle for an individual filer,
  // up to two for joint filers. This is not a universal rule of court practice.
  const maxAllowed = filingType === 'joint' ? 2 : 1;
  return Math.min(requested, maxAllowed);
}

export function calculateSecuredAverageMonthlyPayment({ monthlyPayment, monthsRemaining }) {
  const payment = toCurrencyNumber(monthlyPayment);
  const months = Math.min(Math.max(0, Math.floor(toCurrencyNumber(monthsRemaining))), 60);
  return (payment * months) / 60;
}

export function calculateHousingMortgageRentDeduction({ irsStandardAllowance, averageSecuredPayment }) {
  const standard = toCurrencyNumber(irsStandardAllowance);
  const secured = toCurrencyNumber(averageSecuredPayment);
  return Math.max(standard - secured, 0);
}

export function calculateTotalDeductions(deductions) {
  return Object.values(deductions).reduce((sum, value) => sum + toCurrencyNumber(value), 0);
}

export function calculateMeansTestDisposableIncome({ combinedMonthlyIncome, deductions }) {
  const totalDeductions = calculateTotalDeductions(deductions);
  const monthlyDisposableIncome = combinedMonthlyIncome - totalDeductions;
  const sixtyMonthDisposableIncome = monthlyDisposableIncome * 60;

  return {
    totalDeductions,
    monthlyDisposableIncome,
    sixtyMonthDisposableIncome,
  };
}
