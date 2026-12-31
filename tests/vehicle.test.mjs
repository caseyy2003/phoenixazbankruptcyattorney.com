import test from 'node:test';
import assert from 'node:assert/strict';
import { vehicleData as data } from '../data/exemptions/vehicle.mjs';
import { vehicleEquity, vehicleQuestions, getVehicleRule, estimateVehicle } from '../lib/exemptions/vehicle.mjs';

const car = (value, payoff = 0, share = 100, spouse = 0) => ({ value, payoff, share, spouse });
const sample = { state: 'FL', date: '2026-12-29', joint: false, residency: 'yes', cars: [car(40000)] };
const run = (state, answers = {}, extra = {}) => estimateVehicle({ ...sample, state, answers, ...extra });
const two = { cars: [car(3000), car(7000)] };

test('all 51 jurisdictions have sources, coverage and bounded estimates for both years', () => {
  const codes = 'AK AL AR AZ CA CO CT DC DE FL GA HI IA ID IL IN KS KY LA MA MD ME MI MN MO MS MT NC ND NE NH NJ NM NV NY OH OK OR PA RI SC SD TN TX UT VA VT WA WI WV WY'.split(' ');
  assert.deepEqual(Object.keys(data.states).sort(), codes);
  for (const state of codes) {
    const local = data.states[state];
    assert.ok(local.citation && local.sources.length && local.sources.every(s => new URL(s).protocol === 'https:'));
    for (const date of [data.from, data.updated, '2027-01-01', data.through]) {
      for (const system of ['state', 'federal']) {
        const rule = getVehicleRule(state, date, system);
        if (system === 'federal' && !local.federalChoice) {
          assert.equal(rule, null);
          continue;
        }
        assert.ok(rule);
        for (const joint of [false, true]) {
          const input = { ...sample, state, system, date, joint, cars: joint ? [car(50000,0,50,50)] : sample.cars };
          const questions = vehicleQuestions(rule, input);
          const answers = Object.fromEntries(questions.map(q => [q.key, q.options
            ? (q.key === 'necessary' || q.key === 'eligible' ? 'yes' : q.options.no ? 'no' : Object.keys(q.options)[0])
            : q.key === 'used' ? '0' : '150']));
          const r = estimateVehicle({ ...input, answers });
          if (rule.mode === 'review') assert.ok(r.review);
          else {
            assert.ok(r.protected >= 0 && r.uncovered >= 0, state);
            assert.equal(r.protected + r.uncovered, r.equity);
            assert.ok(r.rows.every(row => row.protected + row.uncovered === row.equity));
          }
        }
      }
    }
  }
});

test('payoff, fractional shares, underwater cars and odd cents', () => {
  const r = run('FL', {}, { joint: true, cars: [car('20,000.01', '2,000', 50, 50), car(12000, 19000)] });
  assert.deepEqual(r.rows[0].interests, [900001,900000]);
  assert.equal(r.equity, 1800001);
  assert.equal(r.rows[1].equity, 0);
  assert.equal(r.protected, 1000000);
  assert.equal(run('FL', {}, { cars: [car(20000,8000,25)] }).equity, 300000);
});

test('rejects incomplete amounts, invalid percentages, excess vehicles and unknown filing statuses', () => {
  for (const cars of [[], [car('')], [car(100,'')], [car(-10)], [car('1,20')], [car('1e4')], [car(1.234)],
    [car(1,0,0)], [car(2,0,60,50)], [car(1),car(1),car(1)]]) {
    assert.ok(vehicleEquity({ cars, joint: true }).error);
  }
  assert.ok(vehicleEquity({ cars: [car(10)] }).error);
});

test('invalid dates, domicile uncertainty, unknown rules and missing answers return equity only', () => {
  for (const extra of [{ date: '2026-11-30' }, { date: '2027-04-01' }, { date: '2027-02-29' },
    { residency: 'no' }, { state: 'XX' }, { system: 'federal' }, { system: 'other' }, { answers: { enhanced0: 'unsure' } }, {}]) {
    const r = run('AZ', {}, extra);
    assert.ok(r.review);
    assert.equal(r.equity, 4000000);
    assert.equal(r.protected, undefined);
  }
});

test('Arizona adjusts in January, supports disability and combines only shared joint interests', () => {
  for (const [date, limit, enhanced] of [['2026-12-31',16500,27500],['2027-01-01',17100,28500]]) {
    assert.equal(run('AZ', { enhanced0: 'no' }, { date }).protected, limit * 100);
    assert.equal(run('AZ', { enhanced0: 'yes' }, { date }).protected, enhanced * 100);
  }
  const a = { enhanced0: 'no', enhanced1: 'no' };
  assert.equal(run('AZ', a, { joint: true, cars: [car(40000,0,75,25)] }).protected, 3300000);
  assert.equal(run('AZ', a, { joint: true }).protected, 1650000);
  assert.equal(run('AZ', a, { joint: true, cars: [car(20000),car(20000,0,0,100)] }).protected,3300000);
});

test('one-car caps select the greatest eligible protection and pools are not reused', () => {
  assert.deepEqual(run('FL', {}, two).rows.map(r => r.protected), [0,500000]);
  assert.deepEqual(run('CT', {}, two).rows.map(r => r.protected), [300000,400000]);
  assert.equal(run('CA', {}, { joint: true, cars: [car(20000,0,50,50)] }).protected,862500);
  assert.equal(run('MO', {}, two).protected,300000);
  assert.equal(run('MO', {}, { ...two, date: '2027-01-01' }).protected,500000);
  assert.equal(run('SC').protected,800000);
  assert.equal(run('AK', {}, { cars: [car(27001,26000), car(27000)] }).protected,405000);
  assert.equal(run('AK').protected,0);
});

test('federal choice replaces the state exemption and respects separate owners', () => {
  assert.equal(run('TX', {}, { system: 'federal', ...two }).protected,502500);
  assert.equal(run('TX', {}, { system: 'federal', joint: true, cars: [car(50000,0,50,50)] }).protected,1005000);
  assert.equal(run('AR', {}, { system: 'federal' }).protected,502500);
  assert.ok(run('AR').review);
});

test('other property allowances need a confirmed balance, bounded by available protection', () => {
  assert.ok(run('TN').review);
  assert.ok(run('TN', { remaining0: '15,000' }).review);
  assert.ok(run('TN', { remaining0: '1,00' }).error);
  assert.equal(run('TN', { remaining0: '0' }).protected,0);
  assert.equal(run('IN', { remaining0: '4,000' }, two).protected,400000);
  assert.ok(run('SD', { head: 'neither', remaining0: 6000 }).review);
  assert.equal(run('TX', { family: 'single', eligible: 'yes', used: 42500 }).protected,750000);
  assert.ok(run('TX', { family: 'single', eligible: 'yes', used: 0 }, two).review);
  assert.equal(run('TX', { eligible: 'yes', used: 97000 }, { ...two, joint: true }).protected,300000);
});

test('employment, disability, second vehicle and support conditions', () => {
  assert.equal(run('DE', { car0: 'no' }).protected,0);
  assert.equal(run('DE', { car0: 'yes' }).protected,2500000);
  assert.equal(run('KS', { car0: 'adapted' }).protected,4000000);
  assert.equal(run('MN', { car0: 'regular' }).protected,1020000);
  assert.ok(run('MN', { car0: 'disabled' }).review);
  assert.equal(run('MN', { car0: 'work' }).protected,1375000);
  assert.equal(run('NY', { car0: 'yes' }).protected,1362500);
  assert.equal(run('OR', { support: 'yes' }).protected,300000);
  assert.equal(run('CO', { enhanced: 'yes' }).protected,2500000);
  assert.equal(run('LA', { second: 'no', car0: 'no', car1: 'no' }, two).protected,700000);
  assert.equal(run('LA', { second: 'no', car0: 'yes', car1: 'no' }, { cars: [car(30000),car(30000)] }).protected,3500000);
});
