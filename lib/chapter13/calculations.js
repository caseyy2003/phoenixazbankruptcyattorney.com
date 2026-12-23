import { getMedianForState } from '../means-test/medianRepository';

// Calculations are estimates of level monthly payments, not confirmation findings.
// Use the filed/estimated allowed claim balances (including prepetition arrears).
export function toNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

const hasNumber = (value) => value !== '' && value !== null && value !== undefined
  && Number.isFinite(Number(value)) && Number(value) >= 0;
const yes = (value) => value === 'yes';
const sum = (items) => items.reduce((total, amount) => total + amount, 0);
const ceilMoney = (amount) => Math.ceil((amount - 1e-9) * 100) / 100;
const DAY = 86400000;

export function determinePlanTerm({ state, filingDate, householdSize, currentMonthlyIncome }) {
  const size = Number(householdSize);
  const standards = getMedianForState(state, filingDate);
  const annualGross = Math.round(toNumber(currentMonthlyIncome) * 1200) / 100;
  if (!standards || !Number.isInteger(size) || size < 1 || !hasNumber(currentMonthlyIncome)) {
    return { householdSize: size, medianAnnual: null, annualGross, commitmentMonths: null, medianComparison: 'unknown' };
  }
  // 1325(b)(4): highest median for a household of the same size or smaller.
  const medianAnnual = Math.max(...standards.median.slice(0, Math.min(size, 4)))
    + Math.max(size - 4, 0) * standards.medianAdditionalPerson;
  const underMedian = annualGross < medianAnnual;
  return {
    householdSize: size,
    medianAnnual,
    annualGross,
    commitmentMonths: underMedian ? 36 : 60,
    medianComparison: underMedian ? 'under_median' : 'at_or_over_median',
    period: standards.period,
    medianVerifiedAsOf: standards.medianVerifiedAsOf,
    medianProvisional: standards.medianProvisional,
    source: standards.source,
  };
}

export function calculateArrears(monthlyPayment, monthsBehind) {
  return toNumber(monthlyPayment) * toNumber(monthsBehind);
}

function arrears(row, payment) {
  if (!yes(row.behind)) return 0;
  return hasNumber(row.arrearsAmount) ? toNumber(row.arrearsAmount) : calculateArrears(payment, row.monthsBehind);
}

export function calculateNonExemptEquity({ value, liens = [], exemptAmount = 0, ownershipPercent = 100 }) {
  const rawEquity = Math.max(toNumber(value) - sum(liens.map(toNumber)), 0)
    * Math.min(toNumber(ownershipPercent), 100) / 100;
  return { rawEquity, nonExemptEquity: Math.max(rawEquity - toNumber(exemptAmount), 0) };
}

export function calculateUnpaidAttorneyFees(totalAttorneyFees, paidBeforeFiling) {
  return Math.max(toNumber(totalAttorneyFees) - toNumber(paidBeforeFiling), 0);
}

export function grossUpForTrustee(baseAmount, trusteeRatePercent) {
  const trusteeRate = Math.min(toNumber(trusteeRatePercent), 10) / 100;
  const grossPlanBase = toNumber(baseAmount) / (1 - trusteeRate);
  return { trusteeRate, grossPlanBase, trusteeAddedAmount: grossPlanBase - toNumber(baseAmount) };
}

export function amortizedMonthlyPayment(principal, annualPercent, months) {
  const balance = toNumber(principal);
  const term = Number(months);
  if (!balance || !Number.isInteger(term) || term < 1) return 0;
  const monthlyRate = toNumber(annualPercent) / 1200;
  if (!monthlyRate) return balance / term;
  return balance * monthlyRate / (-Math.expm1(-term * Math.log1p(monthlyRate)));
}

function validDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const time = Date.parse(date + 'T00:00:00Z');
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === date;
}

export function vehicleDaysSinceDebt(debtDate, filingDate) {
  if (!validDate(debtDate) || !validDate(filingDate)) return null;
  const days = (Date.parse(filingDate) - Date.parse(debtDate)) / DAY;
  return days >= 0 ? days : null;
}

export function estimateVehicleSecuredTreatment(vehicle, planLengthMonths, filingDate) {
  const notes = [];
  const owed = yes(vehicle.hasLoan) ? toNumber(vehicle.owed) : 0;
  if (!yes(vehicle.keep)) {
    if (owed && !hasNumber(vehicle.surrenderDeficiency)) notes.push('A surrendered vehicle may have an unsecured deficiency. No deficiency was entered.');
    return { securedClaimEstimate: 0, arrearsToCure: 0, directMonthly: 0,
      unsecuredDeficiency: owed ? Math.min(owed, toNumber(vehicle.surrenderDeficiency)) : 0, notes };
  }
  if (!owed) return { securedClaimEstimate: 0, arrearsToCure: 0, directMonthly: 0, unsecuredDeficiency: 0, notes };
  if (!yes(vehicle.payThroughPlan)) {
    const cure = yes(vehicle.cureArrearsThroughPlan) ? arrears(vehicle, vehicle.monthlyPayment) : 0;
    if (yes(vehicle.behind) && !yes(vehicle.cureArrearsThroughPlan)) notes.push('A kept vehicle has arrears not funded by this plan estimate. Confirm how they will be cured.');
    return { securedClaimEstimate: 0, arrearsToCure: Math.min(cure, owed), directMonthly: toNumber(vehicle.monthlyPayment), unsecuredDeficiency: 0, notes };
  }
  const days = vehicleDaysSinceDebt(vehicle.debtDate, filingDate);
  // The hanging paragraph of 1325(a)(5) protects qualifying purchase-money
  // personal-use vehicle claims within 910 days. Unknown facts use full balance.
  const canEstimateCramdown = vehicle.purchaseMoneyPersonalUse === 'no'
    ? yes(vehicle.cramdownConfirmed)
    : vehicle.purchaseMoneyPersonalUse === 'yes' && days !== null && days > 910;
  const principal = canEstimateCramdown ? Math.min(owed, toNumber(vehicle.value)) : owed;
  if (canEstimateCramdown && principal < owed) notes.push('Vehicle estimate uses a reduced secured claim and adds the remaining balance to general unsecured debt. Valuation and treatment require legal review.');
  else if (vehicle.purchaseMoneyPersonalUse === 'yes' && days !== null && days <= 910) notes.push('The full vehicle claim is used because the qualifying purchase-money debt was incurred within 910 days of filing.');
  else if (principal > toNumber(vehicle.value)) notes.push('The full vehicle balance is used because cramdown eligibility was not established.');
  const securedClaimEstimate = amortizedMonthlyPayment(principal, vehicle.planInterestRate, planLengthMonths) * planLengthMonths;
  // The total owed already includes arrears, so don't add arrears a second time.
  return { securedClaimEstimate, arrearsToCure: 0, directMonthly: 0,
    unsecuredDeficiency: Math.max(owed - principal, 0), notes };
}

// Priority is not the same as nondischargeability. Unknown claims are reserved
// separately at face value rather than silently assumed dischargeable or priority.
export function screenTaxDischargeability(taxDebt) {
  const treatment = taxDebt.treatment;
  if (['priority', 'secured', 'nonpriority', 'nonpriority_nondischargeable'].includes(treatment)) {
    return { status: treatment, amount: toNumber(taxDebt.amount) };
  }
  return { status: 'uncertain', amount: toNumber(taxDebt.amount) };
}

export function calculateScheduleJExpenses(budget = {}) {
  const fields = [
    'housingExpense', 'homeMaintenanceRepairs', 'electricityHeatingGas', 'waterSewerGarbage',
    'foodHousekeepingSupplies', 'childcareAndDependentCare', 'clothingLaundryDryCleaning',
    'medicalDentalMedicine', 'transportationOtherThanCarPayment', 'recreationEntertainment',
    'personalCareProductsServices', 'insuranceNotPayroll', 'taxesNotPayrollWithholding',
    'ongoingDomesticSupport', 'educationForEmploymentOrChildren', 'charitableContributions', 'otherMonthlyExpenses',
  ];
  return sum(fields.map((field) => toNumber(budget[field])));
}

export function compareFeasibility({ estimatedMonthlyPayment, netMonthlyIncome }) {
  const available = Number(netMonthlyIncome);
  const shortfall = Math.max(estimatedMonthlyPayment - available, 0);
  const ratio = available > 0 ? estimatedMonthlyPayment / available : Infinity;
  return {
    outcome: shortfall > 0.000001 ? 'likely_difficult' : ratio > 0.9 ? 'borderline' : 'potentially_feasible',
    shortfall,
    ratio,
    message: shortfall > 0.000001
      ? 'Your stated budget does not cover the estimated minimum payment.'
      : ratio > 0.9 ? 'Your stated budget covers the estimate, with little room for unexpected expenses.'
      : 'Your stated budget appears to cover the estimated minimum. Confirmation requires further review.',
  };
}

export function getRealEstateTreatment(data) {
  const home = data.primaryResidence || {};
  const ownsHome = yes(home.ownsHome);
  const homeLoan = ownsHome && yes(home.hasMortgage);
  const keepHome = ownsHome && yes(home.keepHome);
  const homeLiens = homeLoan ? [home.mortgage1Owed, ...(home.mortgageCount === '2' ? [home.mortgage2Owed] : []), home.otherLiens] : [home.otherLiens];
  const homeEquity = ownsHome ? calculateNonExemptEquity({ value: home.homeValue, liens: homeLiens, exemptAmount: home.exemptAmount, ownershipPercent: home.ownershipPercent }) : { nonExemptEquity: 0 };
  const mortgagePayment = homeLoan && keepHome ? toNumber(home.monthlyMortgagePayment) : 0;
  const azConduit = data.state === 'Arizona' && homeLoan && keepHome && yes(home.behind) && !yes(home.courtApprovedDirect);
  const homeConduitMonthly = homeLoan && keepHome && (azConduit || (data.state !== 'Arizona' || !yes(home.behind)) && yes(home.payThroughPlan))
    ? azConduit && home.mortgageCount === '2' ? Math.min(mortgagePayment, toNumber(home.defaultedMonthlyPayment)) : mortgagePayment
    : 0;
  // Arizona generally requires conduit for the defaulted principal-residence
  // mortgage, with court permission needed for direct payment (LBR 2084-4).
  const arrearsPayment = home.mortgageCount === '2' ? toNumber(home.defaultedMonthlyPayment) : mortgagePayment;
  const homeArrearsToCure = homeLoan && keepHome && (azConduit || yes(home.cureArrearsThroughPlan)) ? arrears(home, arrearsPayment) : 0;
  const properties = yes(data.otherRealEstate?.hasOtherRealEstate) ? data.otherRealEstate.properties || [] : [];
  const realEstate = properties.map((p) => {
    const hasLoan = yes(p.hasLoan);
    const equity = calculateNonExemptEquity({ value: p.value, exemptAmount: p.exemptAmount,
      ownershipPercent: p.ownershipPercent, liens: hasLoan ? [p.loan1Owed, ...(p.loanCount === '2' ? [p.loan2Owed] : []), p.otherLiens] : [p.otherLiens] });
    const keepLoan = hasLoan && yes(p.keepProperty);
    return { ...equity, arrears: keepLoan && yes(p.cureArrearsThroughPlan) ? arrears(p, p.monthlyPayment) : 0,
      directMonthly: keepLoan && !yes(p.payThroughPlan) ? toNumber(p.monthlyPayment) : 0,
      conduitMonthly: keepLoan && yes(p.payThroughPlan) ? toNumber(p.monthlyPayment) : 0 };
  });
  return { homeArrearsToCure, homeNonExempt: homeEquity.nonExemptEquity, azConduit, homeConduitMonthly,
    otherRealEstateArrears: sum(realEstate.map((p) => p.arrears)), otherRealEstateNonExempt: sum(realEstate.map((p) => p.nonExemptEquity)),
    otherConduitMonthly: sum(realEstate.map((p) => p.conduitMonthly)),
    directMortgageMonthly: mortgagePayment - homeConduitMonthly + sum(realEstate.map((p) => p.directMonthly)) };
}

export function calculateChapter13Estimate(data) {
  const term = determinePlanTerm(data);
  if (!term.commitmentMonths) return null;
  const requested = Number(data.requestedMonths || term.commitmentMonths);
  const planLengthMonths = Number.isInteger(requested) && requested >= 1 && requested <= 60 ? requested : term.commitmentMonths;
  const planTerm = { ...term, planLengthMonths, fullPaymentRequired: planLengthMonths < term.commitmentMonths,
    extensionForCause: term.commitmentMonths === 36 && planLengthMonths > 36 };
  const real = getRealEstateTreatment(data);
  const admin = data.attorneyAndTrustee || {};
  const budget = data.budget || {};
  const vehicles = (data.vehicles?.items || []).slice(0, toNumber(data.vehicles?.vehicleCount));
  const vehicleEquity = sum(vehicles.map((v) => calculateNonExemptEquity({ value: v.value, exemptAmount: v.exemptAmount, ownershipPercent: v.ownershipPercent,
    liens: yes(v.hasLoan) ? [v.owed, v.otherLiens] : [v.otherLiens] }).nonExemptEquity));
  const taxReviews = (yes(data.taxes?.owesTaxes) ? data.taxes.items || [] : []).map((tax) => ({ ...tax, screening: screenTaxDischargeability(tax) }));
  const taxTotal = (statuses) => sum(taxReviews.filter((tax) => statuses.includes(tax.screening.status)).map((tax) => tax.screening.amount));
  const priorityTaxDebt = taxTotal(['priority']);
  const securedTaxDebt = taxTotal(['secured']);
  const uncertainTaxDebt = taxTotal(['uncertain']);
  const nonpriorityTaxDebt = taxTotal(['nonpriority', 'nonpriority_nondischargeable']);
  const otherPriorityDebt = yes(data.taxes?.hasOtherPriorityDebts) ? toNumber(data.taxes.otherPriorityDebtAmount) : 0;
  const domesticSupportArrears = yes(data.domesticSupport?.owesSupportArrears) ? toNumber(data.domesticSupport.arrearageAmount) : 0;
  const priorityTotal = priorityTaxDebt + otherPriorityDebt + domesticSupportArrears;
  const unpaidAttorneyFees = calculateUnpaidAttorneyFees(admin.totalAttorneyFees, admin.paidBeforeFiling);
  const userNonExemptAssets = yes(data.otherAssets?.hasNonExemptAssets) ? toNumber(data.otherAssets.nonExemptAssetValue) : 0;
  const grossNonExempt = real.homeNonExempt + real.otherRealEstateNonExempt + vehicleEquity + userNonExemptAssets;
  // Chapter 7 hypothetical administrative costs and priority distributions come
  // before general unsecured claims; no automatic invented sale-cost percentage.
  const netLiquidationEquity = Math.max(grossNonExempt - toNumber(data.otherAssets?.liquidationCosts) - priorityTotal, 0);
  const trusteePercent = toNumber(admin.trusteePercent);
  const assumedPdi = hasNumber(budget.projectedUnsecuredMonthly) ? toNumber(budget.projectedUnsecuredMonthly) : null;
  const scenario = (months) => {
    const v = vehicles.map((vehicle) => estimateVehicleSecuredTreatment(vehicle, months, data.filingDate));
    const vehicleSecuredTreatment = sum(v.map((row) => row.securedClaimEstimate));
    const vehicleArrearsToCure = sum(v.map((row) => row.arrearsToCure));
    const vehicleDirect = sum(v.map((row) => row.directMonthly));
    const deficiency = sum(v.map((row) => row.unsecuredDeficiency));
    const totalGeneralUnsecuredDebt = toNumber(data.taxes?.unsecuredNonpriorityDebtAmount) + nonpriorityTaxDebt + deficiency;
    const bestInterestFloor = Math.min(netLiquidationEquity, totalGeneralUnsecuredDebt);
    const requiredUnsecuredPayment = months < term.commitmentMonths ? totalGeneralUnsecuredDebt
      : Math.min(totalGeneralUnsecuredDebt, Math.max(bestInterestFloor, (assumedPdi ?? 0) * months));
    const fixed = real.homeArrearsToCure + real.otherRealEstateArrears + vehicleSecuredTreatment + vehicleArrearsToCure
      + priorityTotal + securedTaxDebt + uncertainTaxDebt + unpaidAttorneyFees;
    const azOngoing = real.azConduit ? real.homeConduitMonthly * months : 0;
    const regularOngoing = (real.homeConduitMonthly + real.otherConduitMonthly) * months - azOngoing;
    const nonConduitBase = fixed + regularOngoing;
    const minimum = grossUpForTrustee(nonConduitBase + requiredUnsecuredPayment, trusteePercent);
    // LBR 2084-4(b)(2)(C): reserve 10% for AZ defaulted principal-residence conduit.
    const conduit = grossUpForTrustee(azOngoing, 10);
    const requiredGross = minimum.grossPlanBase + conduit.grossPlanBase;
    const fullGross = grossUpForTrustee(nonConduitBase + totalGeneralUnsecuredDebt, trusteePercent).grossPlanBase + conduit.grossPlanBase;
    const scheduleJTotalExpenses = calculateScheduleJExpenses(budget) + real.directMortgageMonthly + vehicleDirect;
    const netIncomeAfterScheduleJ = toNumber(data.netMonthlyIncome) - scheduleJTotalExpenses;
    const requiredFeasiblePayment = Math.max(0, ceilMoney(requiredGross / months));
    const fullPayment = Math.max(0, ceilMoney(fullGross / months));
    const probableUserPayment = Math.min(fullPayment, Math.max(requiredFeasiblePayment, Math.max(0, netIncomeAfterScheduleJ)));
    const budgetScenarioUnsecuredPaid = Math.min(totalGeneralUnsecuredDebt,
      Math.max(requiredUnsecuredPayment, (probableUserPayment * months - conduit.grossPlanBase) * (1 - minimum.trusteeRate) - nonConduitBase));
    return { months, v, vehicleSecuredTreatment, vehicleArrearsToCure, vehicleDirect, deficiency, totalGeneralUnsecuredDebt, bestInterestFloor,
      requiredUnsecuredPayment, scheduleJTotalExpenses, netIncomeAfterScheduleJ, requiredFeasiblePayment, probableUserPayment, fullPayment, budgetScenarioUnsecuredPaid,
      grossPlanBase: requiredGross, netBaseAmount: nonConduitBase + azOngoing + requiredUnsecuredPayment,
      trusteeAddedAmount: minimum.trusteeAddedAmount + conduit.trusteeAddedAmount, trusteeRate: minimum.trusteeRate,
      feasibility: compareFeasibility({ estimatedMonthlyPayment: requiredFeasiblePayment, netMonthlyIncome: netIncomeAfterScheduleJ }) };
  };
  const current = scenario(planLengthMonths);
  const at36 = scenario(36);
  const at60 = scenario(60);
  const uncertaintyFlags = [
    'This is a level-payment estimate, not a determination of confirmation or discharge. Actual allowed claims, interest, payment timing, trustee requirements and exemptions may differ. Ongoing loan payments are assumed to continue for the modeled term.',
    'The liquidation estimate uses the protected equity and Chapter 7 costs you entered. It does not independently establish exemption eligibility, liens, sale costs, federal homestead limits, present-value adjustments or solvent-estate interest.',
    ...(assumedPdi === null ? ['Projected disposable income under 11 U.S.C. § 1325(b) was not entered. The minimum does not establish the required unsecured distribution; Schedule J cash flow is not Form 122C-2 disposable income.'] : []),
    ...(uncertainTaxDebt ? ['Unclassified taxes are reserved at their full entered balance for planning, not classified as priority or determined dischargeable.'] : []),
    ...(securedTaxDebt ? ['Secured tax claims are included at the entered balance; required interest and lien treatment may increase payments.'] : []),
    ...(real.azConduit ? ['Arizona defaulted principal-residence mortgage payments are included in the trustee payment using a 10% conduit reserve; other payments use the selected trustee percentage.'] : []),
    ...(planTerm.extensionForCause ? ['A below-median plan longer than 36 months requires court approval for cause.'] : []),
    ...(planTerm.fullPaymentRequired ? ['A shorter commitment period generally requires payment in full of allowed unsecured claims. This estimate assumes that treatment.'] : []),
    ...(yes(data.primaryResidence?.ownsHome) && yes(data.primaryResidence?.hasMortgage) && yes(data.primaryResidence?.keepHome) && yes(data.primaryResidence?.behind) && !real.homeArrearsToCure ? ['The retained home has mortgage arrears not funded in this estimate. Confirm how the default will be cured.'] : []),
    ...(yes(data.otherRealEstate?.hasOtherRealEstate) && (data.otherRealEstate.properties || []).some((p) => yes(p.hasLoan) && yes(p.keepProperty) && yes(p.behind) && !yes(p.cureArrearsThroughPlan)) ? ['A retained other property has arrears not funded in this estimate. Confirm how the default will be cured.'] : []),
    ...(yes(data.primaryResidence?.ownsHome) && !yes(data.primaryResidence?.keepHome) && yes(data.primaryResidence?.hasMortgage) || yes(data.otherRealEstate?.hasOtherRealEstate) && (data.otherRealEstate.properties || []).some((p) => yes(p.hasLoan) && !yes(p.keepProperty)) ? ['A surrendered property may produce a deficiency claim. Include known deficiencies in other unsecured claims.'] : []),
    ...current.v.flatMap((row) => row.notes),
  ];
  return {
    planTerm,
    feasibility: current.feasibility,
    estimates: { lowEstimate: current.requiredFeasiblePayment, highEstimate: current.probableUserPayment },
    totals: { ...current, unpaidAttorneyFees, estimatedMonthlyAt36: at36.requiredFeasiblePayment, estimatedMonthlyAt60: at60.requiredFeasiblePayment,
      minimumScenarioUnsecuredPaid: current.requiredUnsecuredPayment,
      minimumScenarioUnsecuredRemaining: Math.max(current.totalGeneralUnsecuredDebt - current.requiredUnsecuredPayment, 0),
      budgetScenarioUnsecuredRemaining: Math.max(current.totalGeneralUnsecuredDebt - current.budgetScenarioUnsecuredPaid, 0) },
    drivers: { ...real, vehicleSecuredTreatment: current.vehicleSecuredTreatment, vehicleArrearsToCure: current.vehicleArrearsToCure,
      vehicleDirect: current.vehicleDirect, vehicleEquity, priorityTaxDebt, securedTaxDebt, uncertainTaxDebt, nonpriorityTaxDebt, otherPriorityDebt, domesticSupportArrears,
      grossNonExempt, netLiquidationEquity, bestInterestFloor: current.bestInterestFloor, userNonExemptAssets, unpaidAttorneyFees, trusteeAddedAmount: current.trusteeAddedAmount },
    taxReviews,
    uncertaintyFlags: [...new Set(uncertaintyFlags)],
  };
}
