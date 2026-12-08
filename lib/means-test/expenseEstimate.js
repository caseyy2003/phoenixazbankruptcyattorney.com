import { toCurrencyNumber, calculateSecuredAverageMonthlyPayment, calculateHousingMortgageRentDeduction, calculateMeansTestDisposableIncome, getAllowedVehicleCount } from './calculations';
import { getNationalStandardAmount, getHealthCareAllowance, getHousingAllowances, getTransportationOperatingAllowance } from './irsStandardsData';

export function calculateVehicleDeduction({ status, monthlyPayment, monthsRemaining, ownershipStandard }) {
  if (status === 'paidOff') return { ownership: 0, secured: 0 };
  if (!['loan', 'lease'].includes(status) || !(toCurrencyNumber(monthlyPayment) > 0)) return { ownership: NaN, secured: NaN };
  if (status === 'lease') return { ownership: ownershipStandard, secured: 0 };
  const months = toCurrencyNumber(monthsRemaining);
  if (!Number.isInteger(months) || months <= 0) return { ownership: NaN, secured: NaN };
  const secured = calculateSecuredAverageMonthlyPayment({ monthlyPayment, monthsRemaining });
  return { ownership: Math.max(ownershipStandard - secured, 0), secured };
}

export function calculateExpenseEstimate({ screening, deductions, standards, combinedMonthlyIncome }) {
  const county = standards?.counties.find(({ id }) => id === screening.county);
  const housing = getHousingAllowances(screening.expensePeople, county);
  const count = getAllowedVehicleCount({ claimedVehicleCount: deductions.vehicleCountClaimed, filingType: screening.filingType });
  const vehicles = Array.from({ length: count }, (_, i) => calculateVehicleDeduction({
    status: deductions[`car${i + 1}Status`], monthlyPayment: deductions[`car${i + 1}MonthlyPayment`],
    monthsRemaining: deductions[`car${i + 1}MonthsRemaining`], ownershipStandard: standards?.vehicleOwnership ?? NaN,
  }));
  const ownership = vehicles.reduce((sum, car) => sum + car.ownership, 0);
  const securedVehicles = vehicles.reduce((sum, car) => sum + car.secured, 0);
  const mortgage = screening.residenceOwnership === 'owner' ? toCurrencyNumber(deductions.mortgagePayment) : 0;
  const health = getHealthCareAllowance(screening.expensePeople, screening.age65OrOlder, standards);
  const fields = {
    nationalLiving: getNationalStandardAmount(screening.expensePeople, standards),
    healthCare: health,
    housingOperating: housing?.operating ?? NaN,
    housingMortgageRent: calculateHousingMortgageRentDeduction({ irsStandardAllowance: housing?.mortgageRent ?? NaN, averageSecuredPayment: mortgage }),
    transportOperating: getTransportationOperatingAllowance(count, county),
    publicTransportation: count === 0 ? (standards?.publicTransportation ?? NaN) : 0,
    vehicleOwnership: ownership,
    securedDebtPayments: mortgage + securedVehicles,
  };
  for (const key of ['taxesAndPayroll', 'lifeInsurance', 'courtOrderedPayments', 'childCare', 'education',
    'healthDisability', 'telecommunication', 'otherNecessaryExpenses', 'healthInsurance', 'disabilityInsurance',
    'healthSavings', 'elderCareSupport', 'dependentEducationUnder18', 'additionalFoodClothing',
    'charitableContributions', 'familyViolenceProtection', 'excessHomeEnergy']) fields[key] = deductions[key];
  return { ...calculateMeansTestDisposableIncome({ combinedMonthlyIncome, deductions: fields }), fields, vehicles, county, allowedVehicleCount: count };
}
