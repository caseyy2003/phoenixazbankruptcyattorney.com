import assert from 'node:assert/strict';
import test from 'node:test';
import {
  estimateHomestead, getHomesteadRule, homeEquity, homesteadQuestions, jurisdictions,
} from '../lib/exemptions/homestead.mjs';

const form = (state, extra = {}) => ({
  state, filingDate:'2026-12-23', value:600000, mortgage:100000, liens:0, share:100,
  domicile:'yes', primary:'yes', recent:'no', otherClaim:'no', recorded:'yes',
  enhanced:'no', minor:'no', married:'no', priorDebt:'no', land:'yes', federalElection:'yes',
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
    ['MD','2026-06-01',null,125000], ['MN','2026-07-01',null,540000],
    ['OR','2026-07-01',154200,158300], ['SC','2026-07-01',null,80125],
  ]) {
    const prior = new Date(Date.parse(from)-86400000).toISOString().slice(0,10);
    assert.equal(estimate(state,{filingDate:prior}).limit,before);
    assert.equal(estimate(state,{filingDate:from}).limit,after);
  }
  for (const filingDate of ['2026-02-30','2026-12-23Z','2027-01-01','']) review(estimate('CA',{filingDate}));
  review(estimate('VA',{filingDate:'2027-04-01'}));
});
test('county tiers and unavailable data', () => {
  for (const [county,amount] of [['Albany',170700],['Queens',204825],['All other New York counties',102400]]) {
    assert.equal(estimate('NY',{county}).limit,amount);
  }
  assert.equal(Object.keys(estimate('WA').period.counties).length,39);
  assert.equal(estimate('WA',{county:'King'}).limit,940000);
  for (const county of ['Garfield','unknown','toString','']) review(estimate('WA',{county}));
  review(estimate('CA'));
  for (const [median,amount] of [[100000,370650],[550000,550000],[1400000,741300]]) {
    assert.equal(estimate('CA',{median}).limit,amount);
  }
});
test('co-owners, fractional shares, competing claims and declarations', () => {
  for (const [code,limit] of [['IL',25000],['SC',40062.5],['AK',18225],['ME',40000],['MT',106456.75]]) {
    assert.equal(estimate(code,{share:25}).limit,limit,code);
  }
  assert.equal(estimate('ME',{minor:'yes'}).limit,160000);
  assert.equal(estimate('ME',{share:25,enhanced:'yes'}).limit,60000);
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
