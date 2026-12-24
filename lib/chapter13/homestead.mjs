import { jurisdictions, homeEquity, estimateHomestead, homesteadQuestions } from '../exemptions/homestead.mjs';

const stateCodes = new Map(jurisdictions.map(({ name, code }) => [name, code]));
const dollars = value => /^\d+(?:\.\d{1,2})?$/.test(String(value)) && Number(value) <= 9999999999;
const cents = value => Math.round(Number(value) * 100);

// The Chapter 13 intake uses full state names and separate mortgage balances.
// Only the primary residence gets this exemption. All liens are whole-home amounts.
export function planHomestead(form) {
  const home = form.primaryResidence;
  if (home?.ownsHome !== 'yes') return null;
  const balances = home.hasMortgage === 'yes'
    ? [home.mortgage1Owed, ...(home.mortgageCount === '2' ? [home.mortgage2Owed] : [])] : [];
  const answers = home.homestead || {};
  const input = {
    ...answers, state: stateCodes.get(form.state), filingDate: form.filingDate,
    primary: 'yes', value: home.homeValue, share: home.ownershipPercent,
    mortgage: balances.every(dollars) ? balances.reduce((n, v) => n + cents(v), 0) / 100 : null,
    liens: home.otherLiens === '' ? 0 : home.otherLiens,
  };
  const equity = homeEquity(input);
  const base = { equity, questions: [], covered: null, excess: null };
  if (!equity) return { ...base, status: 'invalid', error: 'Check the home value, ownership share and balances. Use a positive home value and at most two decimal places for dollars.' };
  if (!equity.owned) return { ...base, status: 'none', covered: 0, excess: 0 };
  if (home.exemptionMode === 'manual') {
    if (!dollars(home.exemptAmount) || Number(home.exemptAmount) > equity.owned) {
      return { ...base, status: 'manual', error: 'Enter the protected amount from $0 up to your share of the equity, with at most two decimal places.' };
    }
    return { ...base, status: 'manual', covered: Number(home.exemptAmount),
      excess: (cents(equity.owned) - cents(home.exemptAmount)) / 100 };
  }

  const result = estimateHomestead(input);
  const available = homesteadQuestions(input).filter(q => q.key !== 'primary');
  // A.R.S. § 33-1101(B) gives a married couple one limit. Elsewhere the
  // shared estimator can model just one claimant's interest, never a doubled cap.
  if (result.period && form.filingType === 'joint' && input.state !== 'AZ') {
    available.unshift({ key: 'oneSpouse', pass: 'yes',
      label: 'Does the entire share you entered belong to just one spouse who will claim the exemption?',
      reason: 'For a shared interest in a joint filing, confirm the total protected amount for both spouses.' });
  }
  const questions = [];
  const unresolved = (status, error) => ({ ...base, period: result.period, status, questions, error });
  for (const q of available) {
    questions.push(q);
    const answer = answers[q.key];
    if (q.money || q.options) {
      if (q.money ? !dollars(answer) || !Number(answer) : !q.options.includes(answer)) {
        return unresolved('pending', q.money ? 'Enter the prior year’s county median or use a confirmed protected amount.' : 'Select the county where your home is located.');
      }
    } else if (!['yes', 'no', 'unsure'].includes(answer)) {
      return unresolved('pending', 'Answer the homestead questions to estimate the protected equity.');
    } else if (answer === 'unsure' || (q.pass && answer !== q.pass)) {
      return unresolved('review', q.reason);
    }
  }
  if (!['estimated', 'uncapped'].includes(result.status)) {
    return unresolved('review', result.reasons.join(' '));
  }
  return { ...result, questions, county: result.period.kind === 'county' ? input.county : null };
}

// Discard answers that no longer apply, including a manual amount entered
// before a change in ownership, value or loan balances.
export function refreshHomestead(form, path) {
  const home = form.primaryResidence;
  if (['state', 'filingDate', 'filingType', 'primaryResidence.ownsHome', 'primaryResidence.ownershipPercent'].includes(path)) {
    home.homestead = {};
    home.exemptionMode = 'estimate';
    home.exemptAmount = '';
    return;
  }
  if (!path.startsWith('primaryResidence.')) return;
  if (/\.(homeValue|hasMortgage|mortgageCount|mortgage[12]Owed|otherLiens|exemptionMode)$/.test(path)) {
    home.exemptAmount = '';
  }
  const visible = planHomestead(form)?.questions || [];
  home.homestead = Object.fromEntries(visible.map(q => [q.key, home.homestead[q.key] ?? '']));
}
