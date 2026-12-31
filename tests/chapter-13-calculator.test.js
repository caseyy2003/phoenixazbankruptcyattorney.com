const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const root = path.join(__dirname, '..');
const json = (name) => JSON.parse(fs.readFileSync(path.join(root, 'data/means-test', name + '.json'), 'utf8'));
const context = { oldMedian: json('20251101-median'), newMedian: json('20260401-median'), decemberMedian: json('20261201-median') };
test.before(async () => {
  Object.assign(context, await import('../lib/chapter13/homestead.mjs'), await import('../lib/chapter13/vehicles.mjs'));
});
const files = ['means-test/tablePeriods', 'means-test/medianRepository', 'chapter13/estimatorSchema', 'chapter13/calculations', 'chapter13/validation'];
const source = files.map(name => fs.readFileSync(path.join(root, 'lib', name + '.js'), 'utf8').replace(/^import[\s\S]*?from ['"][^'"]+['"];?/gm, '').replace(/export /g, '')).join('\n');
const h = vm.runInNewContext(source + '\n({ getMedianForState, MEDIAN_STATES, createInitialChapter13Form, updateFilingHousehold, newVehicle, newProperty, newTax, determinePlanTerm, grossUpForTrustee, vehicleDaysSinceDebt, estimateVehicleSecuredTreatment, calculateChapter13Estimate, calculateNonExemptEquity, validateChapter13Step, validateChapter13Form, amortizedMonthlyPayment })', context);
const near = (actual, expected, tolerance = 0.01) => assert(Math.abs(actual - expected) <= tolerance, `Expected ${expected}, received ${actual}`);
const form = (date = '2026-12-23') => {
  const f = h.createInitialChapter13Form(date);
  f.state = 'Arizona';
  Object.assign(f, { currentMonthlyIncome: '3000', netMonthlyIncome: '4000', budgetConfirmed: true });
  Object.assign(f.attorneyAndTrustee, { totalAttorneyFees: '0', paidBeforeFiling: '0', trusteePercent: '8' });
  f.taxes.unsecuredNonpriorityDebtAmount = '0';
  f.budget.housingExpense = '1000';
  return f;
};
const vehicle = (overrides = {}) => ({ ...h.newVehicle(), value: '12000', owed: '20000', planInterestRate: '6', purchaseMoneyPersonalUse: 'yes', debtDate: '2026-01-01', ...overrides });
const attachVehicle = (f, v = vehicle()) => { f.vehicles.vehicleCount = '1'; f.vehicles.items = [v]; return f; };
const result = (f) => h.calculateChapter13Estimate(f);

test('a new or restarted plan requires a state before selecting a median or estimating a payment', () => {
  const f = h.createInitialChapter13Form('2026-12-23');
  f.currentMonthlyIncome = '7000';
  assert.equal(f.state, '');
  for (const state of ['', 'unknown']) {
    f.state = state;
    const errors = h.validateChapter13Step(0, f);
    assert.equal(errors.state, 'Select your state.');
    assert.equal(errors.filingDate, undefined);
    assert.equal(h.determinePlanTerm(f).commitmentMonths, null);
    assert.equal(result(f), null);
  }
  for (const state of h.MEDIAN_STATES) {
    f.state = state;
    assert.equal(Object.keys(h.validateChapter13Step(0, f)).length, 0, state);
  }
  f.state = 'Arizona';
  assert.equal(h.determinePlanTerm(f).commitmentMonths, 60);
  f.state = 'District of Columbia';
  assert.equal(h.determinePlanTerm(f).commitmentMonths, 36);
  f.filingDate = '';
  assert.ok(h.validateChapter13Step(0, f).filingDate);
});

test('the payment warning distinguishes a missing projected distribution from an explicit zero', () => {
  const f = form();
  f.taxes.unsecuredNonpriorityDebtAmount = '36000';
  for (const income of ['3000', '9000']) {
    f.currentMonthlyIncome = income;
    for (const value of ['', '0', 0, '200', '', null, undefined]) {
      f.budget.projectedUnsecuredMonthly = value;
      const estimate = result(f);
      assert.equal(estimate.missingProjectedIncome, value === '' || value == null);
      assert.equal(estimate.totals.requiredUnsecuredPayment,
        value === '200' ? 200 * estimate.planTerm.planLengthMonths : 0);
    }
  }
});

test('all 50 states and DC use the applicable filing-date table and extra person increment', () => {
  assert.equal(h.MEDIAN_STATES.length, 51);
  for (const [state, values] of Object.entries(context.decemberMedian.values)) {
    assert.deepEqual([...h.getMedianForState(state, '2026-12-01').median], values);
  }
  assert.equal(h.getMedianForState('Arizona', '2026-11-30').median[0], 73935);
  assert.equal(h.getMedianForState('Arizona', '2026-12-01').median[0], 75555);
  assert.equal(h.getMedianForState('Arizona', '2026-02-28').median[0], 72039);
  assert.equal(h.getMedianForState('District of Columbia', '2026-12-23').median[0], 93268);
  assert.equal(h.getMedianForState('District of Columbia', '2026-11-30').median[0], 85391);
  assert.equal(h.getMedianForState('District of Columbia', '2025-11-01').median[0], 83202);
  assert.equal(h.determinePlanTerm({ state: 'Arizona', filingDate: '2026-12-23', currentMonthlyIncome: '7500', householdSize: 6 }).medianAnnual, 144232);
  assert.equal(h.getMedianForState('Arizona', '2026-02-30'), null);
  const verified = h.getMedianForState('Arizona', '2026-12-24');
  assert.equal(verified.medianVerifiedAsOf, '2026-12-24');
  assert.equal(verified.medianProvisional, false);
  assert.equal(h.getMedianForState('Arizona', '2026-12-25').medianProvisional, true);
  assert.equal(h.getMedianForState('Arizona', '2027-01-01').medianProvisional, true);
  assert.equal(h.getMedianForState('Alaska', '2026-10-31').period.median, '20260401');
});

test('Chapter 13 uses every December row for each household size and applies the extra-person increment', () => {
  for (const state of h.MEDIAN_STATES) {
    const row = context.decemberMedian.values[state];
    for (const size of [1, 2, 3, 4, 5, 8]) {
      const plan = h.determinePlanTerm({ state, filingDate: '2026-12-24', householdSize: size, currentMonthlyIncome: '3000' });
      const expected = Math.max(...row.slice(0, size)) + Math.max(0, size - 4) * 11100;
      assert.equal(plan.medianAnnual, expected, state);
    }
  }
});

test('median changes and household size change the applicable commitment period', () => {
  const f = form('2026-11-30');
  f.currentMonthlyIncome = '6250';
  assert.equal(result(f).planTerm.commitmentMonths, 60);
  f.filingDate = '2026-12-01';
  assert.equal(result(f).planTerm.commitmentMonths, 36);
  f.currentMonthlyIncome = '8000';
  f.householdSize = '3';
  assert.equal(result(f).planTerm.commitmentMonths, 36);
  f.householdSize = '1';
  assert.equal(result(f).planTerm.commitmentMonths, 60);
  f.currentMonthlyIncome = '6296.25'; // exactly $75,555 annualized
  assert.equal(result(f).planTerm.commitmentMonths, 60);
  f.currentMonthlyIncome = '6296.24';
  assert.equal(result(f).planTerm.commitmentMonths, 36);
  f.currentMonthlyIncome = '';
  assert.equal(result(f), null);
});

test('trustee is grossed up from payments received, percentage is capped', () => {
  for (const rate of [0, 8, 10, 25]) {
    const gross = h.grossUpForTrustee(36000, rate);
    near(gross.grossPlanBase * (1 - gross.trusteeRate), 36000, 1e-8);
    near(gross.trusteeRate, Math.min(rate, 10) / 100, 1e-9);
  }
  near(h.grossUpForTrustee(36000, 8).grossPlanBase / 36, 1086.9565217391305, 1e-8);
});

test('exact 910-day boundary, full-claim amortization and unsecured deficiency', () => {
  const f = form();
  const base = vehicle();
  const date910 = new Date(Date.parse(f.filingDate) - 910 * 86400000).toISOString().slice(0, 10);
  const date911 = new Date(Date.parse(f.filingDate) - 911 * 86400000).toISOString().slice(0, 10);
  assert.equal(h.vehicleDaysSinceDebt(date910, f.filingDate), 910);
  assert.equal(h.vehicleDaysSinceDebt(date911, f.filingDate), 911);
  const inside = h.estimateVehicleSecuredTreatment({ ...base, debtDate: date910, behind: 'yes', arrearsAmount: '1000' }, 60, f.filingDate);
  near(inside.securedClaimEstimate / 60, 386.6560305886, 1e-8);
  assert.equal(inside.arrearsToCure, 0);
  assert.equal(inside.unsecuredDeficiency, 0);
  const outside = h.estimateVehicleSecuredTreatment({ ...base, debtDate: date911 }, 60, f.filingDate);
  near(outside.securedClaimEstimate / 60, 231.9936183531, 1e-8);
  assert.equal(outside.unsecuredDeficiency, 8000);
  assert.equal(h.estimateVehicleSecuredTreatment({ ...base, debtDate: '' }, 60, f.filingDate).unsecuredDeficiency, 0);
  assert.equal(h.estimateVehicleSecuredTreatment({ ...base, purchaseMoneyPersonalUse: 'unknown' }, 60, f.filingDate).unsecuredDeficiency, 0);
  assert.equal(h.estimateVehicleSecuredTreatment({ ...base, purchaseMoneyPersonalUse: 'no', cramdownConfirmed: 'yes' }, 60, f.filingDate).unsecuredDeficiency, 8000);
  near(h.amortizedMonthlyPayment(12000, 0, 60), 200);
});

test('amortization independently changes the 36- and 60-month scenario totals and includes deficiencies once', () => {
  const f = attachVehicle(form(), vehicle({ debtDate: '2023-01-01' }));
  const e = result(f);
  near(e.totals.estimatedMonthlyAt36, Math.ceil(h.amortizedMonthlyPayment(12000, 6, 36) / .92 * 100) / 100);
  near(e.totals.estimatedMonthlyAt60, Math.ceil(h.amortizedMonthlyPayment(12000, 6, 60) / .92 * 100) / 100);
  assert.equal(e.totals.totalGeneralUnsecuredDebt, 8000);
});

test('Arizona defaulted mortgage includes ongoing conduit and cure, direct exception correctly removes conduit', () => {
  const f = form();
  f.currentMonthlyIncome = '6500'; f.netMonthlyIncome = '4000';
  f.attorneyAndTrustee.trusteePercent = '10';
  f.primaryResidence = { ...f.primaryResidence, ownsHome: 'yes', exemptionMode: 'manual', hasMortgage: 'yes', homeValue: '250000', mortgage1Owed: '200000', exemptAmount: '50000',
    keepHome: 'yes', monthlyMortgagePayment: '1800', behind: 'yes', arrearsAmount: '10800', cureArrearsThroughPlan: 'no' };
  f.budget.housingExpense = '0'; // loan is not double-counted
  let e = result(f);
  assert.equal(e.planTerm.planLengthMonths, 60);
  assert.equal(e.drivers.homeConduitMonthly, 1800);
  assert.equal(e.drivers.homeArrearsToCure, 10800);
  assert.equal(e.drivers.directMortgageMonthly, 0);
  near(e.totals.requiredFeasiblePayment, 2200);
  f.attorneyAndTrustee.trusteePercent = '8';
  near(result(f).totals.requiredFeasiblePayment, 2195.66);
  f.primaryResidence.courtApprovedDirect = 'yes';
  f.primaryResidence.cureArrearsThroughPlan = 'yes';
  f.primaryResidence.payThroughPlan = 'yes'; // hidden stale input
  e = result(f);
  assert.equal(e.drivers.homeConduitMonthly, 0);
  assert.equal(e.drivers.directMortgageMonthly, 1800);
  near(e.totals.requiredFeasiblePayment, 195.66);
  f.primaryResidence.behind = 'no';
  f.primaryResidence.payThroughPlan = 'no';
  assert.equal(result(f).drivers.homeArrearsToCure, 0);
  assert.equal(result(f).drivers.homeConduitMonthly, 0);
});

test('only the defaulted mortgage is conduit for a two-mortgage Arizona case', () => {
  const f = form();
  Object.assign(f.primaryResidence, { ownsHome: 'yes', exemptionMode: 'manual', hasMortgage: 'yes', keepHome: 'yes', mortgageCount: '2', monthlyMortgagePayment: '2400',
    defaultedMonthlyPayment: '1800', mortgage1Owed: '100000', mortgage2Owed: '20000', homeValue: '125000', exemptAmount: '5000', behind: 'yes', arrearsAmount: '10000' });
  let e = result(f);
  assert.equal(e.drivers.homeConduitMonthly, 1800);
  assert.equal(e.drivers.directMortgageMonthly, 600);
  f.state = 'Texas';
  f.primaryResidence.payThroughPlan = 'no';
  e = result(f);
  assert.equal(e.drivers.homeConduitMonthly, 0);
  assert.equal(e.drivers.directMortgageMonthly, 2400);
  f.primaryResidence.payThroughPlan = 'yes';
  assert.equal(result(f).drivers.homeConduitMonthly, 2400);
});

test('direct payments reduce budget, negative cash flow and shortfalls remain visible', () => {
  const f = attachVehicle(form(), vehicle({ payThroughPlan: 'no', monthlyPayment: '450' }));
  f.netMonthlyIncome = '3000';
  f.budget.housingExpense = '2000';
  let e = result(f);
  assert.equal(e.totals.netIncomeAfterScheduleJ, 550);
  f.netMonthlyIncome = '2000';
  e = result(f);
  assert.equal(e.totals.netIncomeAfterScheduleJ, -450);
  assert.equal(e.feasibility.shortfall, 450);
  assert.equal(e.feasibility.outcome, 'likely_difficult');
});

test('liquidation floor includes primary home, paid-off vehicles, ownership share and priority costs, capped at remaining unsecured debt', () => {
  const f = attachVehicle(form(), vehicle({ hasLoan: 'no', value: '25000', exemptAmount: '16500' }));
  f.vehicles.exemptionMode = 'manual';
  Object.assign(f.primaryResidence, { ownsHome: 'yes', exemptionMode: 'manual', hasMortgage: 'yes', homeValue: '700000', mortgage1Owed: '150000', exemptAmount: '437600', ownershipPercent: '100', monthlyMortgagePayment: '1500' });
  f.taxes.unsecuredNonpriorityDebtAmount = '100000';
  f.otherAssets.liquidationCosts = '5000';
  f.domesticSupport.owesSupportArrears = 'yes';
  f.domesticSupport.arrearageAmount = '20000';
  let e = result(f);
  near(e.drivers.homeNonExempt, 112400);
  near(e.drivers.vehicleEquity, 8500);
  near(e.drivers.bestInterestFloor, 95900);
  f.taxes.unsecuredNonpriorityDebtAmount = '10000';
  assert.equal(result(f).drivers.bestInterestFloor, 10000);
  assert.equal(h.calculateNonExemptEquity({ value: 100000, liens: [40000], ownershipPercent: 50, exemptAmount: 10000 }).nonExemptEquity, 20000);
});

test('toggling hidden taxes, properties, mortgage loans and counts excludes previous values', () => {
  const f = form();
  f.taxes.items = [{ ...h.newTax(), treatment: 'priority', amount: '10000' }];
  f.otherRealEstate.properties = [{ ...h.newProperty(), hasLoan: 'yes', value: '200000', loan1Owed: '100000', loan2Owed: '10000', exemptAmount: '0', monthlyPayment: '1000', behind: 'yes', arrearsAmount: '6000' }];
  Object.assign(f.primaryResidence, { ownsHome: 'yes', exemptionMode: 'manual', hasMortgage: 'no', homeValue: '500000', exemptAmount: '437600', mortgage1Owed: '400000', behind: 'yes', arrearsAmount: '10000' });
  let e = result(f);
  assert.equal(e.drivers.priorityTaxDebt, 0);
  assert.equal(e.drivers.otherRealEstateArrears, 0);
  assert.equal(e.drivers.otherRealEstateNonExempt, 0);
  assert.equal(e.drivers.homeArrearsToCure, 0);
  assert.equal(e.drivers.homeNonExempt, 62400);
  f.otherRealEstate.hasOtherRealEstate = 'yes';
  e = result(f);
  assert.equal(e.drivers.otherRealEstateNonExempt, 100000);
  f.taxes.owesTaxes = 'yes';
  assert.equal(result(f).drivers.priorityTaxDebt, 10000);
  f.primaryResidence.ownsHome = 'no';
  assert.equal(result(f).drivers.homeNonExempt, 0);
});

test('tax treatment separates confirmed priority and secured claims, nonpriority and unknown reserves', () => {
  const f = form();
  f.taxes.owesTaxes = 'yes';
  f.taxes.items = [['priority', 1000], ['secured', 2000], ['unknown', 3000], ['nonpriority', 4000], ['nonpriority_nondischargeable', 5000]].map(([treatment, amount]) => ({ treatment, amount }));
  const e = result(f);
  assert.equal(e.drivers.priorityTaxDebt, 1000);
  assert.equal(e.drivers.securedTaxDebt, 2000);
  assert.equal(e.drivers.uncertainTaxDebt, 3000);
  assert.equal(e.totals.totalGeneralUnsecuredDebt, 9000);
  assert.equal(e.totals.netBaseAmount, 6000);
});

test('budget-based amount capped at full modeled claims; no arbitrary below-minimum range', () => {
  const f = form();
  f.taxes.unsecuredNonpriorityDebtAmount = '1000';
  f.attorneyAndTrustee.totalAttorneyFees = '4500';
  f.attorneyAndTrustee.paidBeforeFiling = '1000';
  const e = result(f);
  near(e.totals.requiredFeasiblePayment, 105.68);
  near(e.totals.fullPayment, 135.87);
  assert.equal(e.totals.probableUserPayment, e.totals.fullPayment);
  assert.equal(e.totals.budgetScenarioUnsecuredPaid, 1000);
  assert.equal(e.estimates.lowEstimate, e.totals.requiredFeasiblePayment);
  assert.equal(e.estimates.highEstimate, e.totals.probableUserPayment);
});

test('shorter term funds all unsecured claims; below-median extension and optional projected unsecured distribution', () => {
  const f = form();
  f.currentMonthlyIncome = '9000';
  f.taxes.unsecuredNonpriorityDebtAmount = '36000';
  f.requestedMonths = '36';
  let e = result(f);
  assert.equal(e.planTerm.fullPaymentRequired, true);
  assert.equal(e.totals.requiredUnsecuredPayment, 36000);
  near(e.totals.requiredFeasiblePayment, 1086.96);
  f.requestedMonths = '';
  f.budget.projectedUnsecuredMonthly = '200';
  assert.equal(result(f).totals.requiredUnsecuredPayment, 12000);
  f.currentMonthlyIncome = '3000';
  f.requestedMonths = '60';
  e = result(f);
  assert.equal(e.planTerm.extensionForCause, true);
  assert.equal(e.totals.requiredUnsecuredPayment, 12000);
});

test('validation requires essential answers, ignores hidden fields, rejects invalid percentages and amounts', () => {
  const f = form();
  assert.equal(Object.keys(h.validateChapter13Form(f)).length, 0);
  const empty = h.createInitialChapter13Form('2026-12-23');
  assert(h.validateChapter13Form(empty).currentMonthlyIncome);
  assert(h.validateChapter13Form(empty)['taxes.unsecuredNonpriorityDebtAmount']);
  assert(h.validateChapter13Form(empty).budgetConfirmed);
  f.attorneyAndTrustee.trusteePercent = '15';
  assert(h.validateChapter13Step(7, f)['attorneyAndTrustee.trusteePercent']);
  f.attorneyAndTrustee.trusteePercent = '8';
  f.netMonthlyIncome = '-100';
  assert(h.validateChapter13Step(1, f).netMonthlyIncome);
  f.netMonthlyIncome = '4000';
  attachVehicle(f, vehicle({ owed: '5000', value: '12000', exemptAmount: '', planInterestRate: '' }));
  f.vehicles.exemptionMode = 'manual';
  assert(h.validateChapter13Step(4, f)['vehicle.0.exemptAmount']);
  assert(h.validateChapter13Step(4, f)['vehicle.0.planInterestRate']);
  f.vehicles.items[0].exemptAmount = '7000';
  f.vehicles.items[0].planInterestRate = '6';
  assert.equal(Object.keys(h.validateChapter13Step(4, f)).length, 0);
  f.otherRealEstate.properties = [{ ...h.newProperty(), value: '' }];
  assert.equal(Object.keys(h.validateChapter13Step(3, f)).length, 0);
});

test('filing choice seeds household size at one or two and preserves an intentional larger household', () => {
  let f = h.createInitialChapter13Form('2026-12-23');
  f.state = 'Texas';
  assert.equal(f.filingType, 'individual');
  assert.equal(f.householdSize, '1');
  assert.equal(f.requestedMonths, undefined);
  f = h.updateFilingHousehold(f, 'filingType', 'joint');
  assert.equal(f.householdSize, '2');
  f = h.updateFilingHousehold(f, 'filingType', 'individual');
  assert.equal(f.householdSize, '1');
  f = h.updateFilingHousehold(f, 'householdSize', '4');
  f = h.updateFilingHousehold(f, 'filingType', 'joint');
  assert.equal(f.householdSize, '4');
  f = h.updateFilingHousehold(f, 'filingType', 'individual');
  assert.equal(f.householdSize, '4');
  f = h.updateFilingHousehold(f, 'householdSize', '1');
  f = h.updateFilingHousehold(f, 'filingType', 'joint');
  assert.equal(f.householdSize, '2');
  f = h.updateFilingHousehold(f, 'householdSize', '1');
  assert(h.validateChapter13Step(0, f).householdSize);
  f = h.updateFilingHousehold(f, 'householdSize', '2');
  assert.equal(Object.keys(h.validateChapter13Step(0, f)).length, 0);
});

test('individual filing may include a spouse and dependents; plan length uses entered income and household size', () => {
  const f = form();
  f.filingType = 'individual';
  f.householdSize = '3';
  f.currentMonthlyIncome = '8000';
  assert.equal(Object.keys(h.validateChapter13Step(0, f)).length, 0);
  assert.equal(result(f).planTerm.planLengthMonths, 36);
  f.filingType = 'joint';
  assert.equal(result(f).planTerm.planLengthMonths, 36);
  f.householdSize = '2';
  assert.equal(result(f).planTerm.planLengthMonths, 60);
});

function homeowner(state = 'Arizona', changes = {}, answers = {}) {
  const f = form('2026-12-24');
  f.state = state;
  f.taxes.unsecuredNonpriorityDebtAmount = '700000';
  Object.assign(f.primaryResidence, { ownsHome: 'yes', homeValue: '500000',
    homestead: { domicile: 'yes', recent: 'no', ...answers }, ...changes });
  return f;
}
test('ordinary Chapter 13 inputs for 50 states and DC match the standalone exemption calculation', async () => {
  const { jurisdictions, estimateHomestead } = await import('../lib/exemptions/homestead.mjs');
  for (const state of h.MEDIAN_STATES) {
    const code = jurisdictions.find(j => j.name === state).code;
    const answers = { land: 'yes', recorded: 'yes', priorDebt: 'no', specialReview: 'no', enhanced: 'no',
      minor: 'no', married: 'no', federalElection: 'yes', county: code === 'NY' ? 'Kings' : 'Garfield', median: '445000' };
    const f = homeowner(state, {}, answers);
    const expected = estimateHomestead({ ...f.primaryResidence.homestead, state: code, primary: 'yes',
      filingDate: f.filingDate, value: 500000, mortgage: 0, liens: 0, share: 100 });
    assert.deepEqual(Object.keys(h.validateChapter13Step(2, f)), [], state);
    const e = result(f);
    assert.equal(e.drivers.homestead.covered, expected.covered, state);
    assert.equal(e.drivers.homeNonExempt, expected.excess, state);
    assert.equal(e.drivers.bestInterestFloor, expected.excess, state);
    near(e.totals.requiredFeasiblePayment, expected.excess / 36 / .92);
  }
});

test('automatic exemption uses both mortgages, cents and liens once, then costs, priorities and debt cap', () => {
  const f = homeowner('Arizona', { homeValue: '750000.19', hasMortgage: 'yes', mortgageCount: '2',
    mortgage1Owed: '200000.10', mortgage2Owed: '40000.08', otherLiens: '10000',
    monthlyMortgagePayment: '1450', exemptAmount: '999999' });
  f.otherAssets.liquidationCosts = '10000';
  f.taxes.hasOtherPriorityDebts = 'yes';
  f.taxes.otherPriorityDebtAmount = '10000';
  const e = result(f);
  assert.equal(e.drivers.homestead.equity.owned, 500000.01);
  assert.equal(e.drivers.homestead.covered, 437600);
  assert.equal(e.drivers.homeNonExempt, 62400.01);
  near(e.drivers.bestInterestFloor, 42400.01);
  near(e.totals.requiredFeasiblePayment, 52400.01 / .92 / 36);
  near(e.totals.estimatedMonthlyAt60, 52400.01 / .92 / 60);
  f.taxes.unsecuredNonpriorityDebtAmount = '12000';
  assert.equal(result(f).drivers.bestInterestFloor, 12000);
  f.primaryResidence.mortgageCount = '1';
  assert.equal(result(f).drivers.homestead.equity.owned, 540000.09);
  f.primaryResidence.hasMortgage = 'no';
  assert.equal(result(f).drivers.homestead.equity.owned, 740000.19);
  f.filingDate = '2027-01-01';
  assert.equal(result(f).drivers.homestead.covered, 452500);
});

test('review and incomplete inputs cannot produce a payment, even if validation is bypassed', () => {
  const blocked = (f) => {
    assert.ok(h.validateChapter13Step(2, f)['primaryResidence.exemptAmount'], f.state);
    assert.equal(result(f), null, f.state);
  };
  blocked(homeowner('Arizona', {}, { domicile: '' }));
  blocked(homeowner('Arizona', {}, { domicile: 'unsure' }));
  blocked(homeowner('Arizona', {}, { recent: 'yes' }));
  blocked(homeowner('Arizona', { hasMortgage: 'yes', mortgage1Owed: '' }));
  blocked(homeowner('California', {}, { median: '1,25' }));
  blocked(homeowner('Washington', {}, { county: 'missing' }));
  blocked(homeowner('Texas', {}, { land: 'no' }));
  blocked(homeowner('New Jersey', {}, { federalElection: 'no' }));
  blocked(homeowner('New Mexico', {}, { enhanced: 'unsure' }));
  blocked({ ...homeowner('Washington', {}, { county: 'King' }), filingDate: '2027-01-01' });
  const f = homeowner('Arizona', {}, { recent: 'unsure' });
  f.primaryResidence.exemptionMode = 'manual';
  for (const amount of ['', '500001', '-1', '125.999', '1e5']) {
    f.primaryResidence.exemptAmount = amount;
    blocked(f);
  }
  f.primaryResidence.exemptAmount = '412345.67';
  assert.equal(result(f).drivers.homeNonExempt, 87654.33);
  f.primaryResidence.exemptAmount = '0';
  assert.equal(result(f).drivers.homeNonExempt, 500000);
});

test('joint interests, proration, uncapped and underwater homes', () => {
  const f = homeowner('Arizona');
  f.filingType = 'joint';
  assert.equal(result(f).drivers.homeNonExempt, 62400);
  f.state = 'Illinois';
  assert.equal(result(f), null);
  f.primaryResidence.homestead.oneSpouse = 'no';
  assert.equal(result(f), null);
  f.primaryResidence.homestead.oneSpouse = 'yes';
  assert.equal(result(f).drivers.homestead.covered, 50000);
  f.primaryResidence.ownershipPercent = '25';
  f.primaryResidence.homestead.otherClaim = 'no';
  assert.equal(result(f).drivers.homeNonExempt, 100000);
  f.primaryResidence.homestead.otherClaim = 'yes';
  assert.equal(result(f), null);
  assert.equal(result(homeowner('Florida', {}, { land: 'yes' })).drivers.homestead.status, 'uncapped');
  const under = homeowner('Arizona', { hasMortgage: 'yes', mortgage1Owed: '510000', monthlyMortgagePayment: '1200', homestead: {} });
  assert.equal(result(under).drivers.homeNonExempt, 0);
  assert.equal(result(under).drivers.directMortgageMonthly, 1200);
  under.primaryResidence.ownsHome = 'no';
  assert.equal(result(under).drivers.homestead, null);
});
test('editing the home or changing jurisdictions clears stale answers and manual amounts', () => {
  const f = homeowner('Washington', {}, { county: 'King' });
  f.state = 'New York';
  context.refreshHomestead(f, 'state');
  assert.equal(result(f), null);
  assert.equal(f.primaryResidence.homestead.county, undefined);
  f.primaryResidence.homestead = { domicile:'yes', county:'Kings' };
  assert.equal(result(f).drivers.homestead.limit, 204825);
  f.primaryResidence.exemptionMode = 'manual';
  f.primaryResidence.exemptAmount = '100000';
  context.refreshHomestead(f,'primaryResidence.homeValue');
  assert.equal(result(f), null);
  assert.equal(f.primaryResidence.exemptAmount, '');
  const az = homeowner();
  az.primaryResidence.homeValue = '200000';
  context.refreshHomestead(az,'primaryResidence.homeValue');
  assert.equal(az.primaryResidence.homestead.recent, undefined);
  az.primaryResidence.homeValue = '500000';
  assert.equal(result(az), null);
});

test('2027 plan payment uses the new schedules, including the Washington minimum and manual path', () => {
  for (const [state,answers,amount] of [
    ['California',{median:'310000'},385775],['Hawaii',{enhanced:'yes'},30000],
    ['Utah',{land:'yes'},55600],['Montana',{recorded:'yes'},442862],
  ]) {
    const f = homeowner(state,{},answers);
    f.filingDate = '2027-01-01';
    assert.deepEqual(Object.keys(h.validateChapter13Step(2,f)),[],state);
    const e = result(f);
    assert.equal(e.drivers.homeNonExempt,500000-amount);
    near(e.totals.requiredFeasiblePayment,(500000-amount)/36/.92);
  }
  const f = homeowner('Washington',{homeValue:'125000'},{county:'King'});
  f.filingDate = '2027-01-01';
  assert.equal(result(f).drivers.homeNonExempt,0);
  f.primaryResidence.homeValue = '125000.01';
  assert.match(h.validateChapter13Step(2,f)['primaryResidence.exemptAmount'],/2026 annual/);
  assert.equal(result(f), null);
  f.primaryResidence.exemptionMode = 'manual';
  f.primaryResidence.exemptAmount = '125000.01';
  assert.equal(result(f).drivers.homeNonExempt,0);
});

function autoVehicles(state, items, answers = {}, date = '2026-12-31') {
  const f = form(date);
  f.state = state;
  f.taxes.unsecuredNonpriorityDebtAmount = '100000';
  Object.assign(f.vehicles, { vehicleCount: String(items.length), items, residency: 'yes', answers });
  return f;
}
const ownedCar = (value, overrides = {}) => vehicle({ value, hasLoan: 'no', ...overrides });

test('all states and DC use the standalone vehicle engine and apply only uncovered cents', async () => {
  const { vehicleData } = await import('../data/exemptions/vehicle.mjs');
  const { getVehicleRule, vehicleQuestions, estimateVehicle } = await import('../lib/exemptions/vehicle.mjs');
  assert.equal(Object.keys(vehicleData.states).length, 51);
  for (const [state, local] of Object.entries(vehicleData.states)) {
    assert.ok(h.MEDIAN_STATES.includes(local.name));
    for (const system of local.federalChoice ? ['state', 'federal'] : ['state']) {
      const f = autoVehicles(local.name, [ownedCar('41000.03', { otherLiens: '1000.01', wholesaleValue: '41000.03' })]);
      f.vehicles.system = system;
      const input = { state, date: f.filingDate, system, joint: false, residency: 'yes',
        cars: [{ value: '41000.03', payoff: '1000.01', share: 100 }], answers: f.vehicles.answers };
      const rule = getVehicleRule(state, input.date, system);
      for (const q of vehicleQuestions(rule, input)) {
        input.answers[q.key] = q.options
          ? (['eligible', 'necessary'].includes(q.key) ? 'yes' : q.options.no ? 'no' : Object.keys(q.options)[0])
          : '100';
      }
      const expected = estimateVehicle(input);
      const e = result(f);
      if (state === 'AR' && system === 'state') {
        assert.ok(expected.review);
        assert.equal(e, null);
        continue;
      }
      assert.deepEqual(Object.keys(h.validateChapter13Step(4, f)), [], state);
      assert.equal(e.drivers.vehicleEquity, expected.uncovered / 100, state);
      assert.equal(e.drivers.vehicleExemptions.protected, expected.protected, state);
      assert.equal(e.drivers.bestInterestFloor, expected.uncovered / 100, state);
    }
  }
});

test('AZ protected equity changes the unsecured minimum and monthly estimate, not secured payments', () => {
  const f = autoVehicles('Arizona', [vehicle({ value: '35000.03', owed: '9000.02', otherLiens: '1000',
    exemptAmount: '99999', planInterestRate: '0' })], { enhanced0: 'no' });
  const e = result(f);
  assert.equal(e.drivers.vehicleEquity, 8500.01);
  assert.equal(e.drivers.vehicleSecuredTreatment, 9000.02);
  near(e.totals.requiredFeasiblePayment, (9000.02 + 8500.01) / 36 / .92);
  near(e.totals.estimatedMonthlyAt60, (9000.02 + 8500.01) / 60 / .92);
  f.filingDate = '2027-01-01';
  assert.equal(result(f).drivers.vehicleEquity, 7900.01);
  f.vehicles.answers.enhanced0 = 'yes';
  assert.equal(result(f).drivers.vehicleEquity, 0);
  assert.equal(result(f).drivers.vehicleSecuredTreatment, e.drivers.vehicleSecuredTreatment);
  f.vehicles.items[0].payThroughPlan = 'no';
  f.vehicles.items[0].monthlyPayment = '375';
  assert.equal(result(f).drivers.vehicleDirect, 375);
  assert.equal(result(f).drivers.vehicleSecuredTreatment, 0);
});

test('one-vehicle, pooled, joint, partial and third-party interests are allocated only once', () => {
  const f = autoVehicles('Florida', [ownedCar('4000'), ownedCar('12000')]);
  assert.equal(result(f).drivers.vehicleEquity, 11000);
  f.state = 'Connecticut';
  assert.equal(result(f).drivers.vehicleEquity, 9000);
  f.vehicles.items[0].ownershipPercent = '50';
  assert.equal(result(f).drivers.vehicleEquity, 7000);
  f.vehicles.system = 'federal';
  f.filingType = 'joint';
  f.householdSize = '2';
  assert.equal(result(f), null);
  f.vehicles.items[0].spouseOwnershipPercent = '0';
  Object.assign(f.vehicles.items[1], { ownershipPercent: '0', spouseOwnershipPercent: '100' });
  assert.equal(result(f).drivers.vehicleEquity, 6975);
  f.vehicles.items[0].spouseOwnershipPercent = '51';
  assert.equal(result(f), null);
  assert.ok(h.validateChapter13Step(4, f)['vehicle.0.ownershipPercent']);
  f.vehicles.items = [ownedCar('40000', { ownershipPercent: '75', spouseOwnershipPercent: '25' })];
  f.vehicles.vehicleCount = '1';
  f.state = 'Arizona';
  f.vehicles.system = 'state';
  f.vehicles.answers = { enhanced0: 'no', enhanced1: 'no' };
  assert.equal(result(f).drivers.vehicleEquity, 7000);
});

test('a modeled homestead determines domicile and system for the entire vehicle group', () => {
  const nj = attachVehicle(homeowner('New Jersey', {}, { federalElection: 'yes' }), ownedCar('15000'));
  assert.equal(result(nj).drivers.vehicleExemptions.rule.code, 'US');
  assert.equal(result(nj).drivers.vehicleEquity, 9975);
  const tx = attachVehicle(homeowner('Texas', {}, { land: 'yes' }), ownedCar('20000'));
  tx.vehicles.system = 'federal';
  tx.vehicles.answers = { family: 'single', eligible: 'yes', used: '41000' };
  assert.equal(result(tx).drivers.vehicleEquity, 11000);
  assert.equal(result(tx).drivers.vehicleExemptions.rule.code, 'TX');
});

test('uncertain domicile, missing answers and unavailable periods require a confirmed amount', () => {
  const f = autoVehicles('Arizona', [ownedCar('24000', { ownershipPercent: '50', exemptAmount: '1000' })]);
  for (const residency of ['', 'unsure', 'no', 'yes']) {
    f.vehicles.residency = residency;
    assert.equal(result(f), null);
    assert.ok(Object.keys(h.validateChapter13Step(4, f)).length);
  }
  f.vehicles.answers.enhanced0 = 'unsure';
  assert.equal(result(f), null);
  f.vehicles.exemptionMode = 'manual';
  assert.equal(result(f).drivers.vehicleEquity, 11000);
  for (const amount of ['12000.01', '', '-100', '3.123', '1,25']) {
    f.vehicles.items[0].exemptAmount = amount;
    assert.equal(result(f), null);
  }
  f.filingDate = '2027-04-01';
  context.refreshVehicles(f, 'filingDate');
  assert.equal(result(f), null);
  f.vehicles.items[0].exemptAmount = '0';
  assert.equal(result(f).drivers.vehicleEquity, 12000);
  assert.ok(result(f).drivers.vehicleExemptions.manual);
});

test('more than two vehicles require explicit allocations and no underwater offset', () => {
  const f = autoVehicles('Florida', [ownedCar('5000'), ownedCar('16000'), vehicle()]);
  assert.equal(result(f), null);
  f.vehicles.items[0].exemptAmount = '0';
  f.vehicles.items[1].exemptAmount = '5000';
  assert.equal(result(f).drivers.vehicleEquity, 16000);
  context.refreshVehicles(f, 'vehicles.items.0.value');
  assert.equal(result(f), null);
  assert.ok(f.vehicles.items.every(row => row.exemptAmount === ''));
});

test('state, filing type, exemption, home and vehicle changes invalidate prior answers', () => {
  for (const path of ['state','filingDate','filingType','vehicles.vehicleCount','vehicles.system',
    'vehicles.exemptionMode','primaryResidence.exemptionMode','vehicles.items.0.owed','vehicles.items.0.otherLiens']) {
    const f = autoVehicles('Arizona', [ownedCar('20000', { exemptAmount: '2000' })], { enhanced0: 'yes' });
    context.refreshVehicles(f, path);
    assert.equal(Object.keys(f.vehicles.answers).length, 0);
    assert.equal(f.vehicles.items[0].exemptAmount, '');
    assert.equal(result(f), null);
  }
});

test('underwater and surrendered loan treatment survives, wholesale values never replace secured claim values', () => {
  const f = autoVehicles('Hawaii', [vehicle({ value: '22000', owed: '14000', planInterestRate: '0' })]);
  assert.equal(result(f), null);
  f.vehicles.items[0].wholesaleValue = '15000';
  assert.equal(result(f).drivers.vehicleEquity, 7000);
  assert.equal(result(f).drivers.vehicleSecuredTreatment, 14000);
  f.vehicles.items[0] = vehicle({ keep: 'no', surrenderDeficiency: '4000' });
  f.vehicles.residency = '';
  assert.equal(result(f).drivers.vehicleEquity, 0);
  assert.equal(result(f).totals.totalGeneralUnsecuredDebt, 104000);
});

test('combined home and vehicle equity is counted once before costs, priority claims and unsecured cap', () => {
  const f = attachVehicle(homeowner('Arizona', { homeValue: '447600' }), ownedCar('25000'));
  f.vehicles.answers.enhanced0 = 'no';
  f.otherAssets.liquidationCosts = '2500';
  Object.assign(f.taxes, { hasOtherPriorityDebts: 'yes', otherPriorityDebtAmount: '4000' });
  const e = result(f);
  assert.equal(e.drivers.grossNonExempt, 18500);
  assert.equal(e.drivers.bestInterestFloor, 12000);
  near(e.totals.requiredFeasiblePayment, 16000 / 36 / .92);
  f.budget.projectedUnsecuredMonthly = '400';
  assert.equal(result(f).totals.requiredUnsecuredPayment, 14400);
  f.taxes.unsecuredNonpriorityDebtAmount = '8000';
  assert.equal(result(f).drivers.bestInterestFloor, 8000);
  assert.equal(result(f).totals.requiredUnsecuredPayment, 8000);
});
