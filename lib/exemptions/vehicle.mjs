import { vehicleData as data } from '../../data/exemptions/vehicle.mjs';

export function getVehicleRule(state, date, system = 'state') {
  if (!Object.hasOwn(data.states, state) || !['state', 'federal'].includes(system)) return null;
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || date < data.from || date > data.through ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) return null;
  const local = data.states[state];
  if (system === 'federal' && !local.federalChoice) return null;
  const rule = system === 'state' ? local : data.federal;
  const period = rule.periods?.filter(p => p.from <= date).pop();
  if (rule.periods && !period) return null;
  return { ...rule, ...period, code: system === 'state' ? state : 'US' };
}

// Convert money to cents and percentages to basis points before allocating equity.
function units(input, percent = false) {
  const s = String(input ?? '').trim();
  if (!(percent ? /^\d{1,3}(?:\.\d{1,2})?$/ : /^\$?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/).test(s)) return null;
  const n = Math.round(Number(s.replace(/[$,]/g, '')) * 100);
  return n <= (percent ? 10000 : 99999999999) ? n : null;
}

export function vehicleEquity({ cars, joint }) {
  if (!Array.isArray(cars) || ![1, 2].includes(cars.length) || typeof joint !== 'boolean') {
    return { error: 'Choose a filing type and enter one or two vehicles.' };
  }
  const rows = [];
  for (const car of cars) {
    const label = 'Vehicle ' + (rows.length + 1);
    const value = units(car?.value), debt = units(car?.payoff);
    const a = units(car?.share, true), b = joint ? units(car?.spouse, true) : 0;
    if (value == null || debt == null) return { error: label + ' needs a value and total payoff. Use 0 if paid off. Enter dollars up to $999,999,999.99.' };
    if (a == null || b == null || a + b === 0 || a + b > 10000) {
      return { error: label + ' ownership must total more than 0% and no more than 100%. Use up to two decimal places.' };
    }
    const net = Math.max(value - debt, 0);
    const equity = Math.round(net * (a + b) / 10000);
    const first = Math.round(net * a / 10000);
    rows.push({ value, debt, net, equity, interests: joint ? [first, equity - first] : [first] });
  }
  return { rows, equity: rows.reduce((sum, r) => sum + r.equity, 0) };
}

const yesNo = { yes: 'Yes', no: 'No' };
const vehicleOptions = {
  DE: ['Is this car necessary for employment?', yesNo],
  KS: ['How do you use this vehicle?', { regular: 'Regular transportation or commuting', adapted: 'Regular transportation, equipped for a qualifying disability', other: 'Neither' }],
  LA: ['Is it substantially adapted and used to transport you or a family member with a physical disability?', yesNo],
  MN: ['Which category applies?', { regular: 'Ordinary personal vehicle', work: 'Reasonably necessary for your trade or profession', disabled: 'Regular use for a qualifying disabled person', adapted: 'Adapted for a disability qualifying for a parking certificate' }],
  ND: ['Did modifications for the owner’s permanent physical disability cost at least $1,500?', yesNo],
  NV: ['Is it specially equipped for permanent disability mobility needs and used by you or a dependent?', yesNo],
  NY: ['Is it equipped for use by a disabled filer?', yesNo],
  NC: ['Did you purchase this vehicle in the last 90 days before filing?', yesNo],
};

export function vehicleQuestions(rule, { joint, cars }) {
  if (!rule) return [];
  const qs = [];
  function ask(key, label, options = yesNo) {
    qs.push({ key, label, options: { ...options, unsure: 'Not sure' } });
  }
  const owners = joint ? ['You', 'Your spouse'] : ['You'];
  switch (rule.code) {
    case 'AZ':
      owners.forEach((_, i) => ask('enhanced' + i, i ? 'Does your spouse or their dependent have a physical disability?' : 'Do you or your dependent have a physical disability?'));
      break;
    case 'CO':
      ask('enhanced', 'Does a filer, spouse or dependent who is 60 or older or qualifies as disabled use the vehicle(s)?');
      break;
    case 'MA':
      ask('necessary', 'Is each car needed for personal transportation or work?');
      owners.forEach((_, i) => ask('enhanced' + i, i ? 'Is your spouse 60 or older or a person with a disability?' : 'Are you 60 or older or a person with a disability?'));
      break;
    case 'SD':
      ask('head', 'Who qualifies as head of the family?', joint
        ? { first: 'Me', second: 'My spouse', neither: 'Neither' } : { first: 'Me', neither: 'I do not' });
      break;
    case 'LA':
      if (cars.length > 1 && !joint) ask('second', 'Are you married or does a child in your household have a driver’s license?');
      break;
    case 'OR':
      ask('support', 'Do you owe child or spousal support or a judgment that includes restitution?');
      break;
    case 'TX':
      if (!joint) ask('family', 'Which personal property limit applies?', { single: 'Single adult outside a family', family: 'Family' });
      ask('eligible', 'Is there a different eligible person for each car? Each must have a license or rely on someone else to drive for them.');
      qs.push({ key: 'used', label: 'Value of other property using this allowance', hint: 'Enter the amount already claimed outside these vehicles. Enter 0 for none or leave blank if unknown.' });
      break;
  }
  if (rule.mode === 'general') owners.forEach((_, i) => qs.push({
    key: 'remaining' + i, label: (i ? 'Spouse’s' : 'Your') + ' confirmed amount available for vehicles',
    hint: 'Use only the amount left for these cars after other property. Leave blank if unknown.',
  }));
  const option = vehicleOptions[rule.code];
  if (option) cars.forEach((_, i) => ask('car' + i, 'Vehicle ' + (i + 1) + ' · ' + option[0], option[1]));
  return qs;
}

// Each filer can select the car that shelters the most of that filer's own
// interest. A pool instead spends down one balance in the order entered.
function allocate(available, caps, pool) {
  if (pool) {
    let left = caps[0];
    return available.map(n => {
      const amount = Math.min(n, left);
      left -= amount;
      return amount;
    });
  }
  const amounts = available.map((n, i) => Math.min(n, caps[i]));
  const best = amounts.indexOf(Math.max(...amounts));
  return amounts.map((n, i) => i === best ? n : 0);
}

function vehicleCap(rule, row, answer) {
  switch (rule.code) {
    case 'AK': return row.value > rule.maxValue * 100 ? 0 : rule.limit;
    case 'DE': return answer === 'yes' ? rule.limit : 0;
    case 'KS': return answer === 'adapted' ? Infinity : answer === 'other' ? 0 : rule.limit;
    case 'NV': return answer === 'yes' ? Infinity : rule.limit;
    case 'MN': return answer === 'regular' ? rule.limit : rule[answer];
    case 'ND':
    case 'NY': return answer === 'yes' ? rule.adapted : rule.limit;
    default: return rule.limit;
  }
}

// All money in the returned estimate is in cents. An equity-only result
// deliberately omits protected and uncovered, including on an expired table.
export function estimateVehicle(input) {
  const base = vehicleEquity(input);
  if (base.error) return base;
  const { state, date, joint, system, residency, answers: a = {} } = input;
  const rule = getVehicleRule(state, date, system);
  const review = reason => ({ ...base, review: reason });
  if (residency !== 'yes') return review('Confirm which state’s law applies under the 730-day domicile rule before relying on an exemption.');
  if (!rule) return review('Check the state, filing date and choice of exemption system. No matching rule is available.');
  if (rule.mode === 'review') return review(rule.note);
  for (const q of vehicleQuestions(rule, input)) {
    if (q.options && (!Object.hasOwn(q.options, a[q.key]) || a[q.key] === 'unsure')) {
      return review('An eligibility question needs review before the limit can be estimated.');
    }
    if (!q.options && units(a[q.key]) == null) {
      if (String(a[q.key] ?? '').trim()) return { error: 'Enter a nonnegative dollar amount with up to two decimal places or leave it blank.' };
      return review('Other property shares this allowance. Confirm how much is available for your vehicles.');
    }
  }

  if (rule.mode === 'general') {
    for (let i = 0; i < (joint ? 2 : 1); i++) {
      const max = rule.otherMax && a.head !== (i ? 'second' : 'first') ? rule.otherMax : rule.generalMax;
      if (units(a['remaining' + i]) > max * 100) {
        return review('The amount entered exceeds the general property limit used here. Check your available balance.');
      }
    }
  }
  const available = base.rows.map(r => r.equity);
  const hasAnswer = value => base.rows.some((_, i) => a['car' + i] === value);
  if ((rule.code === 'NC' && hasAnswer('yes')) || (rule.code === 'MA' && a.necessary !== 'yes') ||
      (rule.code === 'MN' && hasAnswer('disabled'))) {
    return review('Confirm the special vehicle rule and applicable amount with a local bankruptcy attorney.');
  }
  let saved;
  if (rule.mode === 'texas') {
    if (a.eligible !== 'yes' || (!joint && a.family === 'single' && available.length > 1)) {
      return review('Check which vehicle belongs to each eligible person before using the Texas allowance.');
    }
    const remaining = (joint || a.family === 'family' ? rule.family : rule.single) * 100 - units(a.used);
    saved = allocate(available, [Math.max(remaining, 0)], true);
  } else if (rule.mode === 'household') {
    saved = allocate(available, [rule.limit * 100], true);
  } else if (rule.mode === 'louisiana') {
    const adapted = base.rows.map((_, i) => a['car' + i] === 'yes');
    if (adapted.every(Boolean) && adapted.length > 1) return review('Confirm which vehicle can use the household disability allowance.');
    saved = adapted.some(Boolean)
      ? available.map((n, i) => Math.min(n, 100 * (adapted[i] ? rule.adapted : rule.limit)))
      : joint || a.second === 'yes' ? available.map(n => Math.min(n, rule.limit * 100))
        : allocate(available, available.map(() => rule.limit * 100), false);
  } else {
    saved = available.map(() => 0);
    const limits = [];
    for (let person = 0; person < (joint ? 2 : 1); person++) {
      const interests = base.rows.map(r => r.interests[person]);
      const caps = base.rows.map((row, i) => {
        if (rule.mode === 'general') return units(a['remaining' + person]);
        if (rule.enhanced && a[rule.code === 'CO' ? 'enhanced' : 'enhanced' + person] === 'yes') return 100 * rule.enhanced;
        if (rule.support && a.support === 'yes') return 100 * rule.support;
        return 100 * vehicleCap(rule, row, a['car' + i]);
      });
      limits.push(caps);
      const share = allocate(interests, caps, rule.mode !== 'one');
      saved = saved.map((n, i) => n + share[i]);
    }
    // Arizona and Washington also allow both spouses to use their
    // exemptions on the same shared asset. Compare that with separate claims.
    if (joint && rule.combine) {
      base.rows.forEach((r, i) => {
        if (!r.interests.every(n => n > 0)) return;
        const combined = Math.min(r.equity, limits[0][i] + limits[1][i]);
        if (combined > saved.reduce((sum, n) => sum + n, 0)) {
          saved = available.map((_, j) => i === j ? combined : 0);
        }
      });
    }
  }
  const total = saved.reduce((sum, n) => sum + n, 0);
  return {
    equity: base.equity, protected: total, uncovered: base.equity - total,
    rows: base.rows.map((row, i) => ({ ...row, protected: saved[i], uncovered: row.equity - saved[i] })),
  };
}
