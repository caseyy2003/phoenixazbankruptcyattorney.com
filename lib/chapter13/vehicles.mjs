import { vehicleData } from '../../data/exemptions/vehicle.mjs';
import { estimateVehicle, getVehicleRule, vehicleEquity, vehicleQuestions } from '../exemptions/vehicle.mjs';
import { planHomestead } from './homestead.mjs';

const codes = new Map(Object.entries(vehicleData.states).map(([code, rule]) => [rule.name, code]));
const cents = value => /^\d+(?:\.\d{1,2})?$/.test(String(value)) && Number(value) <= 999999999.99
  ? Math.round(Number(value) * 100) : null;

function completed(base, protectedAmounts) {
  const rows = base.rows.map((row, i) => ({
    ...row, protected: protectedAmounts[i], uncovered: row.equity - protectedAmounts[i],
  }));
  const covered = protectedAmounts.reduce((sum, n) => sum + n, 0);
  return { ...base, rows, protected: covered, uncovered: base.equity - covered };
}

// All returned money is in cents. Only a completed result has an uncovered
// amount. Keep loan treatment and the valuation used for secured claims separate.
export function planVehicles(form, home = planHomestead(form)) {
  const group = form.vehicles;
  const items = group?.items ?? [];
  const count = Number(group?.vehicleCount ?? 0);
  const errors = {};
  const base = { errors, rows: [], questions: [], equity: 0 };
  if (!Number.isInteger(count) || count < 0 || count > 20 || items.length !== count) {
    errors['vehicles.vehicleCount'] = 'Check your vehicle count.';
    return base;
  }
  if (!count) return completed(base, []);
  const joint = form.filingType === 'joint';
  const state = codes.get(form.state);
  const date = form.filingDate;
  const local = getVehicleRule(state, date);
  const lockedSystem = home?.period && home.covered != null
    ? (home.period.kind === 'federalOption' ? 'federal' : 'state') : null;
  const system = lockedSystem ?? group.system ?? 'state';
  const rule = getVehicleRule(state, date, system);
  const manualReason = count > 2 ? 'The shared estimator covers up to two vehicles. Confirm your protection across all vehicles.'
    : !local ? 'The vehicle exemption table does not cover this state or filing date.' : '';
  // Older forms without an election used confirmed per-vehicle amounts.
  const manual = !!manualReason || !group.exemptionMode || group.exemptionMode === 'manual';
  const residency = lockedSystem ? form.primaryResidence.homestead?.domicile : group.residency;
  Object.assign(base, { manual, manualReason, lockedSystem, system, rule: manual ? null : rule,
    canChoose: local?.federalChoice && !lockedSystem, residency });
  const cars = [];
  for (const [i, v] of items.entries()) {
    const key = 'vehicle.' + i;
    const loan = v.hasLoan === 'yes' ? cents(v.owed) : 0;
    const liens = cents(v.otherLiens === '' ? 0 : v.otherLiens);
    if (loan === null || liens === null || cents(v.value) === null || (v.hasLoan === 'yes' && !loan)) {
      errors[key + '.value'] = 'Vehicle ' + (i + 1) + ' needs a valid value and balances with at most two decimal places.';
      continue;
    }
    const car = { value: v.value, payoff: (loan + liens) / 100, share: v.ownershipPercent,
      spouse: group.exemptionMode ? v.spouseOwnershipPercent : 0 };
    // Equity is independent per vehicle, even for manual lists of 3–20 cars.
    const single = vehicleEquity({ cars: [car], joint });
    if (single.error) {
      errors[key + '.ownershipPercent'] = single.error.replace('Vehicle 1', 'Vehicle ' + (i + 1));
      continue;
    }
    cars.push(car);
    base.rows.push(single.rows[0]);
    base.equity += single.equity;
  }
  if (Object.keys(errors).length) return base;
  if (!base.equity) return completed(base, items.map(() => 0));

  if (manual) {
    const amounts = items.map((v, i) => {
      const equity = base.rows[i].equity;
      if (!equity) return 0;
      const amount = cents(v.exemptAmount);
      if (amount === null || amount > equity) {
        errors['vehicle.' + i + '.exemptAmount'] = 'Enter the confirmed amount from $0 up to your share of vehicle ' + (i + 1) + ' equity.';
      }
      return amount;
    });
    return Object.keys(errors).length ? base : completed(base, amounts);
  }

  if (!residency) {
    errors['vehicles.residency'] = 'Answer the permanent home question to check which rules apply.';
    return base;
  }
  const answers = group.answers ?? {};
  const input = { state, date, cars, joint, residency, system, answers };
  if (residency === 'yes' && rule) {
    base.questions = vehicleQuestions(rule, input);
    for (const q of base.questions) {
      const answer = answers[q.key];
      if (q.options ? !Object.hasOwn(q.options, answer) : cents(answer) === null) {
        errors['vehicles.answers.' + q.key] = q.options ? 'Answer the vehicle exemption questions.'
          : 'Enter a confirmed dollar amount for the shared allowance or use confirmed protected amounts.';
      }
    }
    if (['HI', 'MA'].includes(rule.code)) {
      // Use wholesale for the exemption only, never to change loan treatment
      // or to erase a difference between market and wholesale values.
      base.wholesale = true;
      cars.forEach((car, i) => {
        if (!base.rows[i].equity) return;
        const wholesale = cents(items[i].wholesaleValue);
        if (wholesale === null) errors['vehicle.' + i + '.wholesaleValue'] = 'Enter the wholesale value for vehicle ' + (i + 1) + '.';
        else car.value = Math.min(Number(car.value), wholesale / 100);
      });
    }
  }
  if (Object.keys(errors).length) return base;
  // Resolve all vehicles in one call so limited and pooled allowances cannot
  // be spent more than once. Ignore any saved manual amounts in estimate mode.
  const result = estimateVehicle(input);
  if (result.review || result.error) {
    base.review = result.review || result.error;
    errors['vehicles.exemptionMode'] = base.review;
    return base;
  }
  return completed(base, result.rows.map(row => row.protected));
}

export function refreshVehicles(form, path) {
  const group = form.vehicles;
  const changedCase = ['state', 'filingDate', 'filingType'].includes(path);
  const changedHome = /^primaryResidence\.(ownsHome|exemptionMode|homestead\.domicile|homeValue|hasMortgage|mortgageCount|mortgage[12]Owed|otherLiens|ownershipPercent)$/.test(path);
  const changedVehicle = /^vehicles\.items\.\d+\.(value|hasLoan|owed|otherLiens|ownershipPercent|spouseOwnershipPercent)$/.test(path);
  if (!changedCase && !changedHome && !changedVehicle &&
      !['vehicles.vehicleCount', 'vehicles.exemptionMode', 'vehicles.system', 'vehicles.residency'].includes(path)) return;
  if (changedCase || changedHome) {
    group.system = 'state';
    group.residency = '';
  }
  if (changedCase || path === 'vehicles.vehicleCount') group.exemptionMode = 'estimate';
  group.answers = {};
  for (const item of group.items) {
    item.exemptAmount = '';
    if (!changedVehicle || path.endsWith('.value')) item.wholesaleValue = '';
    if (path === 'filingType') {
      item.ownershipPercent = '';
      item.spouseOwnershipPercent = '';
    }
  }
}
