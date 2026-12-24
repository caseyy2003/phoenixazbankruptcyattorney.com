import { homesteadData } from '../../data/exemptions/homestead.mjs';

export const { federal, compiledOn } = homesteadData;
export const jurisdictions = Object.entries(homesteadData.states)
  .map(([code, rule]) => ({ code, name: rule.name }))
  .sort((a, b) => a.name.localeCompare(b.name));

export function getHomesteadRule(state, filingDate) {
  const rule = Object.hasOwn(homesteadData.states, state) ? homesteadData.states[state] : null;
  if (!rule) return { rule: null, period: null };
  const valid = typeof filingDate === 'string' && /^\d{4}-\d\d-\d\d$/.test(filingDate)
    && Number.isFinite(Date.parse(filingDate))
    && new Date(filingDate).toISOString().slice(0, 10) === filingDate;
  const period = valid && rule.periods.find(p => filingDate >= p.from && filingDate <= p.through);
  return { rule, period: period || null };
}

// Dollar inputs accept ordinary decimals and correctly grouped pasted US currency.
function number(raw, percent = false) {
  if (!['number', 'string'].includes(typeof raw)) return null;
  const str = String(raw).trim();
  if (!(percent ? /^\d+(?:\.\d{1,4})?$/ : /^\$?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/).test(str)) return null;
  const n = Number(str.replace(/[$,]/g, ''));
  return n <= (percent ? 100 : 9999999999) ? n : null;
}
export const validMedian = raw => number(raw) > 0;
const cents = n => Math.round(n * 100);
const shareOf = (n, share) => Math.round(cents(n) * share / 100) / 100;

export function homeEquity(input) {
  const value = number(input.value);
  const mortgage = number(input.mortgage);
  const liens = number(input.liens);
  const share = number(input.share, true);
  if (!value || mortgage === null || liens === null || !share) return null;
  const equity = Math.max(0, cents(value) - cents(mortgage) - cents(liens)) / 100;
  return { value, mortgage, liens, equity, share, owned: shareOf(equity, share) };
}

// These conditions drive both the UI and the resolver. Missing answers never mean "no".
export function homesteadQuestions(input) {
  const { rule, period: p } = getHomesteadRule(input.state, input.filingDate);
  if (!p) return [];
  const questions = [];
  const ask = (key, label, reason, pass = 'yes') => questions.push({key, label, reason, pass});
  ask('domicile', 'Has this state been your permanent home for all 730 days before filing?',
    'A recent move can change which state’s law applies. Check where you lived in the 180 days before that two-year period.');
  ask('primary', 'Is this your primary residence?', 'A second home, rental or dependent’s home needs a separate review.');
  if (input.domicile !== 'yes' || input.primary !== 'yes') return questions;
  const equity = homeEquity(input);
  if (!equity) return questions;
  if (equity.share < 100) {
    ask('otherClaim', 'Will another owner also claim an exemption on this home?', 'A second claim can change how the exemption is divided. Check the deed and both owners’ exemptions.', 'no');
  }
  if (rule.land) ask('land', rule.land, 'Check the property and eligibility requirements for this exemption.');
  if (rule.recorded) ask('recorded', 'Have you recorded a valid homestead declaration for this property?', 'Confirm your homestead declaration and when it was recorded.');
  if (rule.noPriorDebt) ask('priorDebt', 'Do you owe any debts from before you acquired the home?', 'Earlier debts can affect an Iowa homestead.', 'no');
  const special = p.specialReview ?? rule.specialReview;
  if (special) ask('specialReview', special.label, special.reason, 'no');
  if (rule.enhancement) ask('enhanced', rule.enhancement, 'Check whether you qualify for the higher limit.', null);
  if (p.higherPool && input.enhanced === 'no' && equity.share === 100) {
    ask('minor', 'Does a minor dependent live here as their primary residence?', 'Confirm whether the minor dependent provision applies.', null);
  }
  if (p.spousal && equity.share === 100) {
    ask('married', 'Are you married and the only person on the title?', 'Confirm your marital status and the title to the home.', null);
    if (p.bothPrimary && input.married === 'yes') ask('both', 'Is this also your spouse’s primary residence?', 'Check whether both spouses use the home as their primary residence.', null);
  }
  if (p.kind === 'federalOption') ask('federalElection', 'Are you considering the federal bankruptcy exemptions?', 'This tool has no separate state homestead amount here. Compare the federal option with other protections.');
  if (p.kind === 'county') questions.push({key:'county', label:'Which county is your home in?', options:Object.keys(p.counties)});
  if (p.kind === 'countyMedian') questions.push({key:'median', label:(Number(input.filingDate.slice(0,4)) - 1) + ' county median sale price for a single-family home', money:true});
  // Screen only when the actual comparison could exceed the federal threshold.
  const limit = comparisonLimit(rule, p, input, equity.share);
  if (equity.owned > federal.recentInterestCap &&
      (p.kind === 'noDollarCap' || limit > federal.recentInterestCap)) {
    ask('recent', 'Did you buy the home or acquire an additional ownership interest in the 1,215 days before filing?',
      'A federal limit on recently acquired equity may apply. Check dates, the amount acquired and any rollover from a prior home in the same state.', 'no');
  }
  return questions;
}

export function estimateHomestead(input) {
  const { rule, period: p } = getHomesteadRule(input.state, input.filingDate);
  const equity = homeEquity(input);
  const base = { rule, period:p, equity, limit:null, covered:null, excess:null };
  const review = (...reasons) => ({...base, status:'review', reasons});
  if (!rule || !equity) return {...base, status:'invalid', reasons:['Check the state, dollar amounts and ownership percentage.']};
  if (!p || input.filingDate < federal.from || input.filingDate > federal.through) {
    return review('No matching exemption data for this filing date. Confirm the law in effect on that date.');
  }
  const reasons = homesteadQuestions(input).filter(q => q.reason && (q.pass
    ? input[q.key] !== q.pass : !['yes','no'].includes(input[q.key]))).map(q => q.reason);
  if (rule.reviewShared && equity.share < 100) reasons.push('The type of shared title affects this exemption. Review the deed and any declaration.');
  if (reasons.length) return review(...reasons);

  const { owned, share } = equity;
  // A missing annual table cannot establish an upper limit. The statutory
  // minimum can resolve coverage only when it protects the entire share.
  if (p.kind === 'pendingCounty') {
    if (owned > p.floor) return review('For a 2027 filing, check the 2026 annual price for your county with the Washington Center for Real Estate Research. A quarterly price or last year’s exemption could give you the wrong result.');
    return { ...base, status:'estimated', minimumLimit:p.floor, covered:owned, excess:0, reasons:[] };
  }
  if (p.kind === 'noDollarCap') {
    return {...base, status:'uncapped', covered:owned, excess:0, reasons:[]};
  }
  const limit = comparisonLimit(rule, p, input, share);
  if (limit == null) {
    if (p.kind === 'countyMedian') return review('Confirm the previous calendar year’s countywide median sale price for a single-family home.');
    if (p.kind === 'county') return review('A county amount is unavailable. Verify the local figure before applying a limit.');
    return review('Confirm the exemption amount.');
  }
  const covered = Math.min(owned, limit);
  return {...base, status:'estimated', limit, covered, excess:(cents(owned) - cents(covered)) / 100, reasons:[]};
}

// Pure candidate limit, before eligibility screening. Never expose as an estimate.
function comparisonLimit(rule, p, input, share) {
  let limit = p.limit;
  if (p.kind === 'county') {
    if (!Object.hasOwn(p.counties, input.county) || p.counties[input.county] == null) {
      return null;
    }
    limit = Math.max(p.floor || 0, p.counties[input.county]);
  } else if (p.kind === 'countyMedian') {
    const median = number(input.median);
    if (!median) return null;
    limit = Math.min(p.ceiling, Math.max(p.floor, median));
  } else if (p.kind === 'federalOption') {
    limit = federal.homestead;
  } else if (p.higher && (input.enhanced === 'yes' ||
    (p.higherPool && share === 100 && input.minor === 'yes'))) {
    limit = p.higher;
  } else if (p.spousal && share === 100 && input.married === 'yes' &&
    (!p.bothPrimary || input.both === 'yes')) {
    limit = p.spousal;
  }
  if (!Number.isFinite(limit) || limit <= 0) return null;
  if (rule.prorate) limit = shareOf(limit, share);
  if (p.ownershipPool && share < 100) {
    const pool = p.higherPool && input.enhanced === 'yes' ? p.higherPool : p.ownershipPool;
    limit = Math.min(limit, shareOf(pool, share));
  }
  return limit;
}
