export const CHAPTER13_INTAKE_SCHEMA = [
  { id: 'state_household', title: 'State and household' },
  { id: 'income', title: 'Income' },
  { id: 'primary_residence', title: 'Primary residence' },
  { id: 'other_real_estate', title: 'Other real estate' },
  { id: 'vehicles', title: 'Vehicles' },
  { id: 'taxes_support', title: 'Taxes and support' },
  { id: 'other_assets', title: 'Other nonexempt assets' },
  { id: 'admin_costs', title: 'Attorney fees and trustee fee' },
  { id: 'schedule_j', title: 'Schedule J expenses' },
  { id: 'results', title: 'Results' },
];
export const TAX_TYPE_OPTIONS = ['Income tax', 'Payroll tax', 'Property tax', 'Sales tax', 'Other tax'];
export const ATTORNEY_FEE_DEFAULTS = { totalAttorneyFees: 4500, paidBeforeFiling: 0, trusteePercent: 8 };

export const SCHEDULE_J_FIELDS = [
  ['housingExpense', 'Rent or other housing expense (exclude loan payments entered earlier)'],
  ['homeMaintenanceRepairs', 'Home maintenance, repair and upkeep'],
  ['electricityHeatingGas', 'Electricity, heating fuel and gas'],
  ['waterSewerGarbage', 'Water, sewer and garbage'],
  ['foodHousekeepingSupplies', 'Food and housekeeping supplies'],
  ['childcareAndDependentCare', 'Childcare and dependent care'],
  ['clothingLaundryDryCleaning', 'Clothing, laundry and dry cleaning'],
  ['medicalDentalMedicine', 'Medical, dental and medicine costs'],
  ['transportationOtherThanCarPayment', 'Transportation costs other than car payments'],
  ['recreationEntertainment', 'Recreation and entertainment'],
  ['personalCareProductsServices', 'Personal care products and services'],
  ['insuranceNotPayroll', 'Insurance not already deducted from income or included in loan payments'],
  ['taxesNotPayrollWithholding', 'Taxes not already deducted from income or included in loan payments'],
  ['ongoingDomesticSupport', 'Ongoing support payments (not arrears)'],
  ['educationForEmploymentOrChildren', 'Education expenses for employment or dependent children'],
  ['charitableContributions', 'Charitable contributions'],
  ['otherMonthlyExpenses', 'Other monthly expenses not listed above'],
];

export function newAsset() {
  return { ownershipPercent: '100', exemptAmount: '', otherLiens: '' };
}
export function newProperty() {
  return { ...newAsset(), value: '', hasLoan: 'no', loanCount: '1', loan1Owed: '', loan2Owed: '', monthlyPayment: '',
    behind: 'no', monthsBehind: '', arrearsAmount: '', keepProperty: 'yes', cureArrearsThroughPlan: 'yes', payThroughPlan: 'no' };
}
export function newVehicle(joint = false) {
  return { ...newAsset(), ownershipPercent: joint ? '' : '100', spouseOwnershipPercent: '', wholesaleValue: '',
    value: '', hasLoan: 'yes', owed: '', monthlyPayment: '', planInterestRate: '', debtDate: '',
    purchaseMoneyPersonalUse: 'unknown', cramdownConfirmed: 'no', behind: 'no', monthsBehind: '', arrearsAmount: '',
    keep: 'yes', payThroughPlan: 'yes', cureArrearsThroughPlan: 'yes', surrenderDeficiency: '' };
}
export function newTax() {
  return { amount: '', taxType: TAX_TYPE_OPTIONS[0], treatment: 'unknown' };
}
// Start with the number of filers, but keep a household size the user has
// deliberately entered. A joint filing must include at least two people.
export function updateFilingHousehold(form, field, value) {
  if (field === 'householdSize') {
    return { ...form, householdSize: value, householdSizeEdited: true };
  }
  if (field !== 'filingType' || form.filingType === value) return form;
  const minimum = value === 'joint' ? 2 : 1;
  const useDefault = !form.householdSizeEdited || Number(form.householdSize) < minimum;
  return {
    ...form,
    filingType: value,
    ...(useDefault ? { householdSize: String(minimum), householdSizeEdited: false } : {}),
  };
}
export function createInitialChapter13Form(filingDate = '') {
  return { state: '', filingDate, filingType: 'individual', householdSize: '1', householdSizeEdited: false, currentMonthlyIncome: '', netMonthlyIncome: '',
    primaryResidence: { ...newAsset(), exemptionMode: 'estimate', homestead: {}, ownsHome: 'no', homeValue: '', hasMortgage: 'no', mortgageCount: '1', mortgage1Owed: '', mortgage2Owed: '',
      monthlyMortgagePayment: '', defaultedMonthlyPayment: '', behind: 'no', monthsBehind: '', arrearsAmount: '',
      keepHome: 'yes', cureArrearsThroughPlan: 'yes', courtApprovedDirect: 'no', payThroughPlan: 'no' },
    otherRealEstate: { hasOtherRealEstate: 'no', properties: [] },
    vehicles: { vehicleCount: '0', items: [], exemptionMode: 'estimate', system: 'state', residency: '', answers: {} },
    taxes: { owesTaxes: 'no', items: [], hasOtherPriorityDebts: 'no', otherPriorityDebtAmount: '', unsecuredNonpriorityDebtAmount: '' },
    domesticSupport: { owesSupportArrears: 'no', arrearageAmount: '' },
    otherAssets: { hasNonExemptAssets: 'no', nonExemptAssetValue: '', liquidationCosts: '' },
    attorneyAndTrustee: Object.fromEntries(Object.entries(ATTORNEY_FEE_DEFAULTS).map(([key, value]) => [key, String(value)])),
    budgetConfirmed: false,
    budget: { ...Object.fromEntries(SCHEDULE_J_FIELDS.map(([key]) => [key, ''])), projectedUnsecuredMonthly: '' },
  };
}
