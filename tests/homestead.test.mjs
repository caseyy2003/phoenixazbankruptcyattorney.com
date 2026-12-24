import assert from 'node:assert/strict';
import test from 'node:test';
import {
  estimateHomestead, getHomesteadRule, homeEquity, homesteadQuestions, jurisdictions,
} from '../lib/exemptions/homestead.mjs';

const form = (state, extra = {}) => ({
  state, filingDate:'2026-12-23', value:600000, mortgage:100000, liens:0, share:100,
  domicile:'yes', primary:'yes', recent:'no', otherClaim:'no', recorded:'yes',
  specialReview:'no', enhanced:'no', minor:'no', married:'no', priorDebt:'no', land:'yes', federalElection:'yes',
  ...extra,
});
const estimate = (state, extra) => estimateHomestead(form(state, extra));
function review(result) {
  assert.equal(result.status, 'review');
  for (const key of ['limit','covered','excess']) assert.equal(result[key],null);
  assert.ok(result.reasons.length);
}

test('50 states and DC have cited, non-overlapping records and a working ordinary case', () => {
  const codes = 'AK AL AR AZ CA CO CT DC DE FL GA HI IA ID IL IN KS KY LA MA MD ME MI MN MO MS MT NC ND NE NH NJ NM NV NY OH OK OR PA RI SC SD TN TX UT VA VT WA WI WV WY';
  assert.equal(jurisdictions.map(j => j.code).sort().join(' '), codes);
  for (const {code} of jurisdictions) {
    const result = estimate(code, {county:code === 'NY' ? 'Kings' : 'King', median:550000});
    const {rule, period} = result;
    assert.ok(rule.citation && rule.sources.length && rule.sources.every(url=>new URL(url).protocol === 'https:'),code);
    rule.periods.forEach((p,i) => {
      assert.ok(p.from <= p.through && (!i || rule.periods[i-1].through < p.from));
      for (const date of [p.from,p.through]) assert.equal(getHomesteadRule(code,date).period,p);
    });
    assert.ok(period && ['estimated','uncapped'].includes(result.status),code);
    assert.equal(result.covered + result.excess, 500000,code);
    assert.ok(result.covered > 0 && result.excess >= 0,code);
    review(estimate(code,{domicile:'no'}));
    review(estimate(code,{primary:'unsure'}));
    review(estimate(code,{filingDate:'2035-01-01'}));
  }
});

test('Arizona August CPI-U calculations and rollover, no doubling', () => {
  const aug = [296171,307026,314796,323976,334980];
  let amount=400000;
  for (let i=1;i<aug.length;i++) {
    amount=Math.ceil(amount*aug[i]/aug[i-1]/100)*100;
    if (i>=3) assert.equal(estimate('AZ',{filingDate:(2023+i)+'-01-01'}).limit,amount);
  }
  assert.equal(estimate('AZ',{married:'yes'}).excess,62400);
  assert.equal(estimate('AZ',{filingDate:'2027-01-01'}).limit,452500);
});
test('adjustments only apply for supported dates', () => {
  for (const [state,from,before,after] of [
    ['MO','2027-01-01',15000,40000], ['AL','2027-04-01',18800,20475],
    ['MI','2026-04-01',46125,51150], ['GA','2026-07-01',21500,50000],
    ['MD','2026-06-01',31575,125000], ['MN','2026-07-01',510000,540000],
    ['OR','2026-07-01',154200,158300], ['SC','2026-07-01',76125,80125],
  ]) {
    const prior = new Date(Date.parse(from)-86400000).toISOString().slice(0,10);
    assert.equal(estimate(state,{filingDate:prior}).limit,before);
    assert.equal(estimate(state,{filingDate:from}).limit,after);
  }
  for (const filingDate of ['2026-02-30','2026-12-23Z','2027-07-01','']) review(estimate('CA',{filingDate}));
  review(estimate('VA',{filingDate:'2027-04-01'}));
});
test('county tiers and unavailable data', () => {
  for (const [county,amount] of [['Albany',170700],['Queens',204825],['All other New York counties',102400]]) {
    assert.equal(estimate('NY',{county}).limit,amount);
  }
  assert.equal(Object.keys(estimate('WA').period.counties).length,39);
  assert.equal(estimate('WA',{county:'King'}).limit,940000);
  assert.equal(estimate('WA',{county:'Garfield'}).limit,229091);
  for (const county of ['unknown','toString','']) review(estimate('WA',{county}));
  review(estimate('CA'));
  for (const [median,amount] of [[100000,373175],[550000,550000],[1400000,746350]]) {
    assert.equal(estimate('CA',{median}).limit,amount);
  }
});
test('co-owners, fractional shares, competing claims and declarations', () => {
  for (const [code,limit] of [['IL',25000],['SC',40062.5],['AK',18225],['ME',47137.50],['MT',106457]]) {
    assert.equal(estimate(code,{share:25}).limit,limit,code);
  }
  assert.equal(estimate('ME',{minor:'yes'}).limit,188550);
  assert.equal(estimate('ME',{share:25,enhanced:'yes'}).limit,70700);
  assert.equal(estimate('MA',{enhanced:'yes'}).limit,1000000);
  review(estimate('MA',{share:50}));
  review(estimate('AZ',{share:50,otherClaim:'yes'}));
  review(estimate('NV',{recorded:'no'}));
  review(estimate('IA',{priorDebt:'yes'}));
});
test('conditional limits and sole title Georgia rule', () => {
  for (const [code,amount] of [['MN',1350000],['CO',350000],['MI',76725],['NC',60000],['HI',30000]]) {
    assert.equal(estimate(code,{enhanced:'yes'}).limit,amount);
    review(estimate(code,{enhanced:'unsure'}));
  }
  assert.equal(estimate('GA',{married:'yes',both:'yes'}).limit,100000);
  assert.equal(estimate('GA',{married:'yes',both:'no'}).limit,50000);
  assert.equal(estimate('GA',{married:'yes',both:'yes',share:50}).limit,50000);
  assert.equal(estimate('GA',{married:'yes',filingDate:'2026-06-30'}).limit,43000);
  review(estimate('GA',{married:'yes'}));
});
test('land and recent interests gate comparisons without imposing a blanket cap', () => {
  for (const state of ['AR','DC','IA','KS','FL','OK','SD','TX']) {
    assert.equal(estimate(state).status,'uncapped');
    assert.equal(estimate(state).covered,500000);
    review(estimate(state,{land:'unsure'}));
    review(estimate(state,{recent:'yes'}));
  }
  review(estimate('AZ',{recent:'unsure'}));
  assert.equal(estimate('AZ',{value:314000,recent:'yes'}).covered,214000);
  assert.equal(estimate('PA').limit,31575);
  review(estimate('NJ',{federalElection:'no'}));
});
test('invalid numbers cannot become zero, and valid cents survive', () => {
  for (const [key,v] of [['value',0],['mortgage',''],['liens',null],['share',101],['share',0],['liens',-5],['value','2,50'],['value','1e3'],['value','1.001']]) {
    assert.equal(estimate('AZ',{[key]:v}).status,'invalid');
  }
  assert.equal(estimate('ZZ').status,'invalid');
  assert.equal(estimate('AZ',{value:'$500,000.22',mortgage:50000,liens:100,share:50}).covered,224950.11);
  assert.equal(homeEquity(form('NJ',{value:50})).equity,0);
  assert.equal(estimate('AZ',{value:'537,600.01'}).excess,0.01);
});
test('only visible answers can change the result', () => {
  assert.ok(!homesteadQuestions(form('GA',{share:50})).some(q=>q.key==='married'));
  assert.ok(!homesteadQuestions(form('GA',{primary:'no'})).some(q=>q.key==='married'));
  assert.equal(estimate('GA',{married:'no',both:'yes'}).limit,50000);
  assert.equal(estimate('MI',{minor:'yes'}).limit,51150);
});

test('adjusted Maine amounts, ownership pools and qualifying New Mexico survivors', () => {
  assert.equal(estimate('ME').limit,94300);
  assert.equal(estimate('ME',{enhanced:'yes'}).limit,188550);
  assert.equal(estimate('ME',{share:50,enhanced:'yes'}).limit,141400);
  assert.equal(estimate('ME',{share:40,minor:'yes'}).limit,75420);
  assert.equal(estimate('ME',{share:95,enhanced:'yes'}).limit,188550);
  assert.equal(estimate('NM').limit,150000);
  assert.equal(estimate('NM',{enhanced:'yes'}).limit,300000);
  review(estimate('NM',{enhanced:'unsure'}));
  review(estimate('NM',{enhanced:'yes',recent:'yes'}));
  assert.equal(estimate('NM',{enhanced:'no',recent:'yes'}).limit,150000);
});

test('special debt screens and time-limited Maryland repeat claims', () => {
  for (const code of ['ME','LA','WV','OR']) {
    for (const specialReview of ['yes','unsure',undefined]) review(estimate(code,{specialReview}));
  }
  review(estimate('MD',{filingDate:'2026-05-31',specialReview:'yes'}));
  assert.equal(estimate('MD',{filingDate:'2026-06-01',specialReview:'yes'}).limit,125000);
  assert.equal(estimate('SC',{filingDate:'2026-06-30',share:25}).limit,38062.5);
  assert.equal(estimate('MN',{filingDate:'2026-06-30',enhanced:'yes'}).limit,1275000);
  assert.equal(estimate('MT').limit,425828);
});
test('all 39 Washington figures and the three NY tiers resolve without inventing county prices', () => {
  const wa = getHomesteadRule('WA','2026-12-24').period.counties;
  for (const [county,price] of Object.entries(wa)) {
    assert.ok(Number.isInteger(price) && price>0);
    assert.equal(estimate('WA',{county}).limit,Math.max(125000,price));
  }
  const ny = getHomesteadRule('NY','2026-12-24').period.counties;
  assert.deepEqual([204825,170700,102400].map(n=>Object.values(ny).filter(x=>x===n).length),[10,6,1]);
  assert.equal(estimate('NY',{county:'Queens',recent:'yes'}).limit,204825);
  review(estimate('NY',{county:'Queens',filingDate:'2027-04-01'}));
  review(estimate('WA',{county:'King',filingDate:'2027-01-01'}));
});
test('California uses AB 2782 baselines and the June CPI ratio with separate $25 rounding', () => {
  for (const [base,median,adjusted] of [[373175,'250,000',385775],[746350,'1,250,000',771550]]) {
    assert.equal(estimate('CA',{filingDate:'2026-12-31',median}).limit,base);
    assert.equal(Math.round(base * 364969 / 353044 / 25) * 25, adjusted);
    const jan = estimate('CA',{filingDate:'2027-01-01',median});
    assert.equal(jan.limit,adjusted);
    assert.equal(jan.covered,Math.min(adjusted,500000));
    assert.equal(jan.excess,500000-jan.covered);
  }
  assert.equal(estimate('CA',{median:'512,345.25',filingDate:'2027-01-01'}).limit,512345.25);
  assert.match(homesteadQuestions(form('CA',{filingDate:'2027-01-01'})).find(q=>q.money).label,/2026/);
  review(estimate('CA',{median:'1,23'}));
  review(estimate('CA',{filingDate:'2027-01-01'}));
  review(estimate('CA',{filingDate:'2027-01-01',median:500000,recent:'yes'}));
});

test('January schedules for Hawaii, Montana and Utah use the correct effective dates', () => {
  const jan = {filingDate:'2027-01-01'};
  const dec = {filingDate:'2026-12-31'};
  for (const date of [dec,jan]) {
    assert.equal(estimate('HI',date).limit,20000);
    assert.equal(estimate('HI',{...date,enhanced:'yes'}).limit,30000);
  }
  assert.equal(estimate('MT',dec).limit,425828);
  assert.equal(estimate('MT',jan).limit,442862);
  assert.equal(estimate('MT',{...jan,share:50}).limit,221431);
  review(estimate('MT',{...jan,recorded:'no'}));
  // BLS CPI-U, US city average, all items, unadjusted. Dec 2025 to Nov 2026.
  const prices = [324054,325252,326785,330213,333020,335123,333952,333918,334980,336940,337511,336040];
  const average = prices.reduce((a,b)=>a+b,0)/prices.length/1000;
  assert.equal(Math.round(42000*average/251/100)*100,55600);
  assert.equal(estimate('UT',dec).limit,53700);
  assert.equal(estimate('UT',jan).limit,55600);
  assert.equal(estimate('UT',jan).period.provisional,true);
  review(estimate('UT',{...jan,land:'no'}));
  for (const {code} of jurisdictions) assert.ok(getHomesteadRule(code,jan.filingDate).period,code);
});

test('Washington applies only its guaranteed minimum while annual county prices are pending', () => {
  const jan = {filingDate:'2027-01-01',county:'King'};
  assert.equal(estimate('WA',{...jan,filingDate:'2026-12-31'}).limit,940000);
  const within = estimate('WA',{...jan,value:'225000'});
  assert.equal(within.minimumLimit,125000);
  assert.equal(within.limit,null);
  assert.equal(within.excess,0);
  assert.equal(within.covered,125000);
  assert.equal(estimate('WA',{...jan,value:350000,share:50}).covered,125000);
  review(estimate('WA',{...jan,value:'225000.01',median:940000}));
  review(estimate('WA',{...jan,value:180000,domicile:'no'}));
  review(estimate('WA',{...jan,value:180000,filingDate:'2027-07-01'}));
  assert.ok(!homesteadQuestions(form('WA',jan)).some(q=>q.key==='county'));
});
