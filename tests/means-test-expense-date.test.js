const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const test = require('node:test');
const root = path.join(__dirname, '..');
const json = (name) => JSON.parse(fs.readFileSync(path.join(root, 'data/means-test', name + '.json'), 'utf8'));
const data = { oldExpenses: json('20251101-expenses'), newExpenses: json('20260715-expenses'), oldMedian: json('20251101-median'), newMedian: json('20260401-median'), decemberMedian: json('20261201-median') };
const source = ['numberFormatting', 'tablePeriods', 'medianRepository', 'calculations', 'irsStandardsData', 'stateMedianIncomeData', 'household', 'standardsRepository', 'expenseEstimate', 'validation', 'resultClassification', 'dateHelpers'].map(name => fs.readFileSync(path.join(root, 'lib/means-test', name + '.js'), 'utf8').replace(/^import[\s\S]*?from ['"][^'"]+['"];?/gm, '').replace(/export /g, '')).join('\n');
const h = vm.runInNewContext(source + '\n({ getStateMedianIncome, STATE_MEDIAN_INCOME, MEDIAN_INCOME_EFFECTIVE_DATE, ADDITIONAL_HOUSEHOLD_MEMBER_AMOUNT, STATES, getStandardsForState, getTablePeriod, getPlanningEstimateMessage, TABLE_PERIODS, getDatedMedianIncome, getNationalStandardAmount, getHealthCareAllowance, getHousingAllowances, calculateVehicleDeduction, calculateExpenseEstimate, validateScreeningStep, validateExpenseHousehold, classifyMeansTestResult, classifyMedianResult, getIncomeLookbackPeriod })', data);
const standard = (state='California', date='2026-10-07') => h.getStandardsForState(state, date);
const screening = { state: 'California', filingDate: '2026-10-07', county: '06037', filingType:'individual', householdSize:'1', expensePeople:'1', age65OrOlder:'0', residenceOwnership:'renter', debtsPrimarilyConsumer:'yes' };
const deductions = { vehicleCountClaimed:'1', car1Status:'paidOff', car2Status:'paidOff' };
const estimate = (screen={},debt={},standards=standard()) => h.calculateExpenseEstimate({ screening:{...screening,...screen}, deductions:{...deductions,...debt}, standards, combinedMonthlyIncome:7000 });

test('date periods select actual effective boundaries without expiring on the verification date',()=>{
  for(const [date,median,expenses] of [['2025-11-01','20251101','20251101'],['2026-03-31','20251101','20251101'],['2026-04-01','20260401','20251101'],['2026-07-14','20260401','20251101'],['2026-07-15','20260401','20260715'],['2026-10-07','20260401','20260715'],['2026-10-08','20260401','20260715'],['2026-11-30','20260401','20260715'],['2026-12-01','20261201','20260715'],['2027-04-01','20261201','20260715']]) {
    const p=h.getTablePeriod(date);assert.equal(p.median,median);assert.equal(p.expenses,expenses);
  }
  for(const date of ['',undefined,'2026-10','2026-02-30','2026-13-01','2025-10-31']) assert.equal(h.getTablePeriod(date),null,date);
  assert.equal(h.getIncomeLookbackPeriod('2026-07-15'),'01/01/2026 - 06/30/2026');
});
test('later planning estimates identify verification date and provisional status without invented figures',()=>{
  const current=standard('California','2026-12-24'), later=standard('California','2027-04-01');
  assert.equal(current.period.provisional,false);
  assert.equal(h.getPlanningEstimateMessage(current.period),'');
  assert.equal(standard('California','2026-12-25').period.provisional,true);
  assert.equal(later.period.provisional,true);
  assert.match(h.getPlanningEstimateMessage(later.period),/December 24, 2026/);
  assert.equal(later.period.verifiedAsOf,'2026-12-24');
  assert.match(h.getPlanningEstimateMessage(later.period),/Provisional planning estimate/);
  assert.match(h.getPlanningEstimateMessage(later.period),/Tables and legal thresholds may change/);
  for(const key of ['national','health','median','counties']) assert.deepEqual(later[key],current[key]);
  assert.equal(h.validateScreeningStep({...screening,filingDate:'2027-04-01'}).filingDate,undefined);
});
test('a verified announced successor takes effect only on its stated date',()=>{
  // Selector-only fixture; these are not real future tables or production values.
  const announced={...h.TABLE_PERIODS[2],from:'2026-11-01',package:'test-announced-successor'};
  const periods=[announced,...h.TABLE_PERIODS];
  assert.equal(h.getTablePeriod('2026-10-31',periods).package,'20260715');
  assert.equal(h.getTablePeriod('2026-11-01',periods).package,'test-announced-successor');
  assert.equal(h.getTablePeriod('2026-11-30',periods).package,'test-announced-successor');
});
test('current income exports and both dated lookups match the archived USTP December table',()=>{
  const html=fs.readFileSync(path.join(root,'tests/fixtures/means-test/20261201-median.txt'),'utf8');
  const rows={};
  for(const [row] of html.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)) {
    const cells=Array.from(row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi),
      m=>m[1].replace(/<[^>]*>/g,'').replace(/&nbsp;|\s+/g,' ').trim());
    if(cells.length!==5 || !cells.slice(1).every(v=>/^\$[\d,]+$/.test(v))) continue;
    rows[cells[0]]=cells.slice(1).map(v=>Number(v.replace(/[$,]/g,'')));
    if(cells[0]==='Wyoming') break; // The second table lists territories.
  }
  assert.equal(Object.keys(rows).length,51);
  assert.deepEqual(h.STATE_MEDIAN_INCOME,rows);
  assert.equal(h.MEDIAN_INCOME_EFFECTIVE_DATE,'December 1, 2026');
  assert.match(html,/Add \$11,100 for each individual in excess of 4/);
  assert.equal(h.ADDITIONAL_HOUSEHOLD_MEMBER_AMOUNT,11100);
  for(const [state,amounts] of Object.entries(rows)) {
    for(const size of [1,2,3,4,5,8]) {
      const expected=amounts[Math.min(size,4)-1]+Math.max(0,size-4)*11100;
      assert.equal(h.getStateMedianIncome(state,size),expected,state);
      if(state!=='District of Columbia') {
        assert.equal(h.getDatedMedianIncome(size,standard(state,'2026-12-24')),expected,state);
      }
    }
  }
  assert.equal(h.STATES.length,50);
  assert.equal(standard('District of Columbia','2026-12-24'),null);
  assert.equal(h.getStateMedianIncome('toString',2),null);
  assert.equal(h.getStateMedianIncome('Arizona',1,'2026-02-30'),null);
});
test('the household helper preserves historical tables and dated extra-person increments',()=>{
  for(const state of h.STATES) {
    assert.deepEqual([...standard(state,'2026-04-01').median],data.newMedian.values[state]);
  }
  assert.equal(h.getStateMedianIncome('Arizona',5,'2026-11-30'),132274);
  assert.equal(h.getStateMedianIncome('Arizona',5,'2026-12-01'),133132);
  assert.equal(h.getDatedMedianIncome(1,standard('Arizona','2026-03-31')),72039);
  assert.equal(h.getDatedMedianIncome(1,standard('Arizona','2026-04-01')),73935);
  assert.equal(h.getDatedMedianIncome(5,standard('Arizona')),121174+11100);
  assert.equal(h.getDatedMedianIncome(0,standard()),null);
});
test('December median figures switch on December 1 while July expense figures stay in effect',()=>{
  const nov=standard('Arizona','2026-11-30');
  const dec=standard('Arizona','2026-12-01');
  assert.deepEqual([...nov.median],[73935,89027,104965,121174]);
  assert.deepEqual([...dec.median],[75555,90617,101269,122032]);
  assert.equal(h.getDatedMedianIncome(5,dec),133132);
  for(const key of ['national','health','counties']) assert.deepEqual(dec[key],nov[key]);
  for(const state of h.STATES) {
    assert.deepEqual([...standard(state,'2026-12-01').median],data.decemberMedian.values[state]);
  }
  assert.equal(Object.keys(data.decemberMedian.values).length,51);
  const classify=(state,date,size,income)=>h.classifyMedianResult({
    annualizedCurrentMonthlyIncome:income,
    stateMedianIncome:h.getDatedMedianIncome(size,standard(state,date))
  });
  assert.equal(classify('Arizona','2026-11-30',3,103000),'under_median');
  assert.equal(classify('Arizona','2026-12-01',3,103000),'above_median');
  assert.equal(classify('Illinois','2026-11-30',2,93500),'under_median');
  assert.equal(classify('Illinois','2026-12-01',2,93500),'above_median');
});
test('both expense packages cover all 50 states with complete county and household categories',()=>{
  const manifest=json('manifest');
  assert.equal(manifest.coverage['20251101'].states,50);
  assert.equal(manifest.coverage['20251101'].counties,3144);
  assert.equal(manifest.coverage['20260715'].states,50);
  assert.equal(manifest.coverage['20260715'].counties,3144);
  assert.deepEqual(manifest.coverage['20260715'].unavailableStates,[]);
  assert.deepEqual(manifest.coverage['20251101'].unavailableStates,[]);
  // The latest median source snapshot ships with this repo; historical source URLs remain in the manifest.
  for(const source of manifest.sources.filter(({file}) => file === '20261201-median.txt')) {
    const bytes=fs.readFileSync(path.join(root,'tests/fixtures/means-test',source.file));
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),source.sha256,source.file);
  }
  for(const state of h.STATES) {
    const s=standard(state);assert.equal(s.housingAvailable,true);assert(s.counties.length>0);
    assert(Number.isFinite(estimate({state,county:s.counties[0].id}, {}, s).totalDeductions));
  }
  for(const collection of [data.oldExpenses,data.newExpenses]) for(const rows of Object.values(collection.counties)) {
    assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
    for(const row of rows) {assert.equal(row.housing.length,10);assert(row.housing.every(n=>Number.isInteger(n)&&n>0));assert.equal(row.transportOperating.length,2);assert(row.transportOperating.every(n=>n>0));}
  }
  assert.equal(h.getStandardsForState('Not a state','2026-10-07'),null);
});
test('county housing uses separate operating and mortgage/rent columns; five-or-more is capped',()=>{
  const ca=standard();const la=ca.counties.find(r=>r.id==='06037');const sf=ca.counties.find(r=>r.id==='06075');
  assert.deepEqual({...h.getHousingAllowances(1,la)},{operating:701,mortgageRent:2300});
  assert.deepEqual({...h.getHousingAllowances(1,sf)},{operating:644,mortgageRent:3541});
  assert.deepEqual({...h.getHousingAllowances(8,la)},{operating:983,mortgageRent:3225});
  const az=standard('Arizona','2026-03-01').counties.find(r=>r.id==='04013');
  assert.deepEqual({...h.getHousingAllowances(1,az)},{operating:613,mortgageRent:1335});
  assert.equal(standard('Indiana').counties.length,92);
  assert.deepEqual({...h.getHousingAllowances(1,standard('Indiana').counties.find(r=>r.id==='18097'))},{operating:620,mortgageRent:973});
  assert.equal(standard('Connecticut').counties.length,9);
  assert.equal(standard('Connecticut').counties[0].name,'Capitol Planning Region');
  const maricopa=standard('Arizona').counties.find(r=>r.id==='04013');
  assert.deepEqual([...maricopa.housing],[618,1343,725,1578,765,1662,852,1854,866,1884]);
  for(const [state,count] of [['Alabama',67],['Alaska',30],['Arizona',15],['Florida',67],['New Hampshire',10],['New Mexico',33],['Oklahoma',77],['Oregon',36],['Wyoming',23]]) assert.equal(standard(state).counties.length,count);
});
test('renter ignores a hidden mortgage; owner offsets mortgage and adds debt only once',()=>{
  assert.equal(estimate({}, {mortgagePayment:'9000'}).fields.securedDebtPayments,0);
  const below=estimate({residenceOwnership:'owner'},{mortgagePayment:'2000'});
  assert.equal(below.fields.housingMortgageRent,300);assert.equal(below.fields.securedDebtPayments,2000);
  const above=estimate({residenceOwnership:'owner'},{mortgagePayment:'3000'});
  assert.equal(above.fields.housingMortgageRent,0);assert.equal(above.fields.securedDebtPayments,3000);
});
test('living and health standards use correct date, household sizes, age split, and invalid-count handling',()=>{
  assert.equal(h.getNationalStandardAmount(1,standard()),867);
  assert.equal(h.getNationalStandardAmount(2,standard()),1558);
  assert.equal(h.getNationalStandardAmount(6,standard()),2176+2*397);
  assert.equal(h.getNationalStandardAmount(2,standard('Arizona','2026-03-31')),1481);
  assert.equal(h.getHealthCareAllowance(3,1,standard()),90*2+163);
  assert.equal(h.getHealthCareAllowance(3,1,standard('Arizona','2026-03-31')),84*2+149);
  assert(Number.isNaN(h.getHealthCareAllowance(1,2,standard())));
  assert.equal(h.validateScreeningStep({...screening,expensePeople:'',age65OrOlder:''}).age65OrOlder,undefined);
  assert.equal(h.validateScreeningStep({...screening,expensePeople:'',age65OrOlder:''}).expensePeople,undefined);
  assert(h.validateExpenseHousehold({...screening,age65OrOlder:'2'}).age65OrOlder);
  assert(h.validateExpenseHousehold({...screening,expensePeople:'',age65OrOlder:''}).expensePeople);
  assert(h.validateExpenseHousehold({...screening,filingType:'joint',expensePeople:'1'}).expensePeople);
  assert.equal(Object.keys(h.validateExpenseHousehold({...screening,expensePeople:'2',age65OrOlder:'1'})).length,0);
  assert(h.validateScreeningStep({...screening,filingType:'joint'}).householdSize);
});
test('transport geography resolves county MSAs across state/region boundaries and otherwise uses region',()=>{
  const row=(state,id)=>standard(state).counties.find(r=>r.id===id);
  assert.equal(row('California','06037').transportArea,'Los Angeles');
  assert.equal(row('California','06003').transportArea,'West Region');
  assert.equal(row('Delaware','10003').transportArea,'Philadelphia');
  assert.equal(row('Maryland','24015').transportArea,'Philadelphia');
  assert.equal(row('Wisconsin','55093').transportArea,'Minneapolis-St. Paul');
  assert.equal(row('Missouri','29510').transportArea,'St. Louis');
  assert.equal(row('Maryland','24510').transportArea,'Baltimore');
});
test('zero vehicles receive public transport and ignore hidden loans; paid-off vehicle has no ownership allowance',()=>{
  const zero=estimate({}, {vehicleCountClaimed:'0',car1Status:'loan',car1MonthlyPayment:'9999',car1MonthsRemaining:'60'});
  assert.equal(zero.fields.publicTransportation,220);assert.equal(zero.fields.transportOperating,0);
  assert.equal(zero.fields.vehicleOwnership,0);assert.equal(zero.fields.securedDebtPayments,0);
  const paid=estimate({}, {car1MonthlyPayment:'9999',car1MonthsRemaining:'60'});
  assert.equal(paid.fields.vehicleOwnership,0);assert.equal(paid.fields.securedDebtPayments,0);assert.equal(paid.fields.transportOperating,365);
});
test('financed and leased vehicles use different offsets; loans are averaged over 60 months',()=>{
  const car=(values)=>h.calculateVehicleDeduction({ownershipStandard:703,...values});
  assert.deepEqual({...car({status:'loan',monthlyPayment:'600',monthsRemaining:'30'})},{ownership:403,secured:300});
  assert.deepEqual({...car({status:'loan',monthlyPayment:'900',monthsRemaining:'72'})},{ownership:0,secured:900});
  assert.deepEqual({...car({status:'lease',monthlyPayment:'900',monthsRemaining:'60'})},{ownership:703,secured:0});
  for(const input of [{status:'loan',monthlyPayment:'0',monthsRemaining:'30'},{status:'loan',monthlyPayment:'600',monthsRemaining:'30.5'},{status:'loan',monthlyPayment:'-600',monthsRemaining:'30'},{status:'lease',monthlyPayment:''}]) assert(Number.isNaN(car(input).ownership));
});
test('two loans offset separately; individual cap excludes hidden second loan',()=>{
  const loans={vehicleCountClaimed:'2',car1Status:'loan',car1MonthlyPayment:'1000',car1MonthsRemaining:'60',car2Status:'loan',car2MonthlyPayment:'200',car2MonthsRemaining:'60'};
  const two=estimate({filingType:'joint',householdSize:'2',expensePeople:'2'},loans);
  assert.equal(two.fields.vehicleOwnership,503);assert.equal(two.fields.securedDebtPayments,1200);assert.equal(two.fields.transportOperating,730);
  const single=estimate({},loans);assert.equal(single.fields.vehicleOwnership,0);assert.equal(single.fields.securedDebtPayments,1000);
  const mixed=estimate({filingType:'joint'}, {...loans,car2Status:'lease'});assert.equal(mixed.fields.vehicleOwnership,703);assert.equal(mixed.fields.securedDebtPayments,1000);
});
test('individual cap keeps hidden second-vehicle amounts out of the complete estimate',()=>{
  const first={vehicleCountClaimed:'1',car1Status:'loan',car1MonthlyPayment:'1000',car1MonthsRemaining:'60'};
  const baseline=estimate({},first);
  for(const second of [
    {car2Status:'loan',car2MonthlyPayment:'99999',car2MonthsRemaining:'60',car2Owed:'999999'},
    {car2Status:'loan',car2MonthlyPayment:'-99999',car2MonthsRemaining:'abc',car2Owed:'1e3'},
    {car2Status:'lease',car2MonthlyPayment:'99999',car2MonthsRemaining:'60'},
    {car2Status:'paidOff',car2MonthlyPayment:'99999',car2MonthsRemaining:'60'},
  ]) {
    const actual=estimate({}, {...first,vehicleCountClaimed:'2',...second});
    assert.equal(actual.allowedVehicleCount,1);
    assert.equal(actual.vehicles.length,1);
    for(const key of ['totalDeductions','monthlyDisposableIncome','sixtyMonthDisposableIncome']) assert.equal(actual[key],baseline[key]);
    for(const key of ['vehicleOwnership','securedDebtPayments','transportOperating']) assert.equal(actual.fields[key],baseline.fields[key]);
  }
  const joint=estimate({filingType:'joint'}, {...first,vehicleCountClaimed:'2',car2Status:'loan',car2MonthlyPayment:'200',car2MonthsRemaining:'60'});
  assert.equal(joint.allowedVehicleCount,2);
  assert.equal(joint.vehicles.length,2);
  assert.equal(joint.fields.securedDebtPayments,1200);
  assert(joint.totalDeductions>baseline.totalDeductions);
});
test('full estimate includes standards and actual deductions; below/above median and middle-band branches survive',()=>{
  const r=estimate({}, {taxesAndPayroll:'2477'});
  assert.equal(r.totalDeductions,6800);assert.equal(r.monthlyDisposableIncome,200);assert.equal(r.sixtyMonthDisposableIncome,12000);
  assert.equal(h.classifyMeansTestResult(r),'review_needed');
  assert.equal(h.classifyMeansTestResult({...r,sixtyMonthDisposableIncome:10000}),'no_presumption');
  assert.equal(h.classifyMedianResult({annualizedCurrentMonthlyIncome:7000*12,stateMedianIncome:h.getDatedMedianIncome(1,standard())}),'above_median');
  assert.equal(h.classifyMedianResult({annualizedCurrentMonthlyIncome:6000*12,stateMedianIncome:h.getDatedMedianIncome(1,standard())}),'under_median');
});

// Removing the advanced inputs must remove their hidden arithmetic too.
test('omitted priority/admin deductions cannot silently reduce the consumer estimate', () => {
  const baseline=estimate({}, {taxesAndPayroll:'2477'});
  for(const value of ['99999','invalid','0']) {
    const legacy=estimate({}, {taxesAndPayroll:'2477',priorityDebt:value,chapter13AdminExpense:value,nonPriorityUnsecuredDebt:value});
    assert.equal(legacy.totalDeductions,baseline.totalDeductions);
    assert.equal(legacy.sixtyMonthDisposableIncome,baseline.sixtyMonthDisposableIncome);
    assert.equal(h.classifyMeansTestResult(legacy),'review_needed');
    assert(!Object.hasOwn(legacy.fields,'priorityDebt'));
    assert(!Object.hasOwn(legacy.fields,'chapter13AdminExpense'));
  }
});

