import React, { useEffect, useRef, useState } from 'react';
import { vehicleData as data } from '../../data/exemptions/vehicle.mjs';
import { estimateVehicle, getVehicleRule, vehicleEquity, vehicleQuestions } from '../../lib/exemptions/vehicle.mjs';
import Amount from './Amount';
import styles from './HomesteadEstimator.module.css';
import css from './VehicleEstimator.module.css';

const steps = [
  {
    label: 'Your vehicles',
    instruction: 'Enter each vehicle’s value, loan payoff and the percentage you own. Leave out leases.',
  },
  {
    label: 'Exemption rules',
    instruction: 'Answer any follow-up questions based on your state and filing date.',
  },
  {
    label: 'Your estimate',
    instruction: 'See how much equity may be protected and what could be at risk.',
  },
];
const money = n => n == null ? 'Pending' : n.toLocaleString('en-US', {
  style:'currency', currency:'USD', minimumFractionDigits:Number.isInteger(n) ? 0 : 2,
});
const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,10);
};
const dateLabel = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'});
function Banner() {
  return (
    <div className={styles.banner}>
      <span>Yontz Law, PLLC.</span>
      <h1 className={css.pageTitle}>Vehicle Exemption Estimator</h1>
      <svg viewBox="0 0 430 145" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
        <g fill="none" stroke="#ffd79b" strokeWidth=".8">
          <circle cx="318" cy="72" r="67" opacity=".18" />
          <circle cx="318" cy="72" r="48" opacity=".4" />
        </g>
        <circle cx="318" cy="72" r="32" fill="#ffd398"/>
        <path fill="#7390ad" d="M0 132L160 84l33 2 45-24 19 3 22-12 26 18 20 9 39-18 13-1 53-25v109H0Z"/>
        <path fill="#42698e" d="M0 138l167-46 29 2 30-17 29 8 23-13 64 33 35-26 23-4 30-19v89H0Z"/>
        <path fill="#22486d" d="M0 140l105-23 98-21 60 26 84-11 61-27 22-1v62H0Z"/>
        <path d="M0 145l116-19 314-6v25Z" fill="#0b2949" />
        <g stroke="#092745" strokeWidth="3" strokeLinejoin="round">
          <path fill="#f9c67f" d="M218 116v-9l12-5 19-22q4-5 13-5h39q10 0 18 7l23 17 28 5q11 2 11 12v4H218Z" />
          <path fill="#1e466d" d="M244 99l15-18h23v18Zm46 0V81h12q6 0 12 5l16 13Z" />
          <path d="M286 106h-8m-57 3h10m136 1h12" />
          {[253,347].map(cx => <g key={cx}>
            <circle cx={cx} cy="119" r="13" fill="#0b2949"/>
            <circle cx={cx} cy="119" r="7" fill="#aac2d8"/>
          </g>)}
        </g>
        <path d="M139 138h58m60 0h58m60 0h58" stroke="#e6eef8" strokeWidth="2" />
      </svg>
    </div>
  );
}

const cents = n => n == null ? 'Pending' : money(n / 100);
const blankCar = joint => ({ value: '', payoff: '', share: joint ? '' : '100', spouse: '' });
const initial = () => ({
  state: '', date: '', joint: false, cars: [blankCar(false)],
  residency: '', system: 'state', answers: {},
});

function Select({ label, value, options, change, hint }) {
  return <label className={styles.field}>{label}
    <select value={value ?? ''} onChange={e => change(e.target.value)}>
      <option value="">Choose an option</option>
      {Object.entries(options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
    </select>
    {hint && <small>{hint}</small>}
  </label>;
}

function VehicleFields({ input, patch }) {
  const { cars, joint, state, date, system } = input;
  const wholesale = ['HI','MA'].includes(state) && system === 'state';
  function edit(index, key, value) {
    patch({ cars: cars.map((c, i) => i === index ? { ...c, [key]: value } : c) });
  }
  return <>
    <div className={styles.fields}>
      <Select label="What state do you live in?" value={state}
        options={Object.fromEntries(Object.entries(data.states).map(([key, r]) => [key, r.name]))}
        change={state => patch({ state, residency: '', system: 'state' })} />
      <label className={styles.field}>Expected filing date
        <input type="date" value={date} onChange={e => patch({ date: e.target.value })} />
        <small>Rules available {dateLabel(data.from)} through {dateLabel(data.through)}.</small>
      </label>
    </div>
    <div className={css.block}>
      <Select label="Will this state have been your permanent home for at least 730 days when you file?"
        value={input.residency} change={residency => patch({ residency, system: 'state' })}
        options={{ yes: 'Yes', no: 'No', unsure: 'Not sure' }}
        hint="If you moved between states or are unsure, we’ll show equity only." />
    </div>
    {data.states[state]?.federalChoice && input.residency === 'yes' && <div className={css.block}>
      <Select label="Which exemptions would you like to try?" value={system}
        options={{ state: data.states[state].name + ' exemptions', federal: 'Federal bankruptcy exemptions' }}
        change={system => patch({ system })}
        hint="You can run another estimate to compare. Both spouses must use the same system for all property." />
    </div>}
    <fieldset className={styles.question}>
      <legend>Will your spouse file with you?</legend>
      <div className={css.choices}>
        {[false, true].map(value => <label key={String(value)} data-selected={joint === value}>
          <input type="radio" name="vehicle-filing" checked={joint === value}
            onChange={() => patch({ joint: value, cars: cars.map(c => ({ ...c, share: value ? '' : '100', spouse: '' })) })} />
          {value ? 'Yes' : 'No'}
        </label>)}
      </div>
    </fieldset>
    {cars.map((car, i) => <section key={i} className={css.car}>
      <h3>Vehicle {i + 1}</h3>
      <div className={styles.fields}>
        <Amount label={wholesale ? 'Wholesale resale value' : 'Current vehicle value'}
          value={car.value} onChange={v => edit(i, 'value', v)}
          hint={wholesale ? 'Use an established wholesale guide.' : 'What would the whole car sell for today?'} />
        <Amount label="Total loan payoff" value={car.payoff} onChange={v => edit(i, 'payoff', v)}
          hint="Add all loans and liens on this car. Enter 0 if paid off." />
        <Amount percent label="Your ownership share" value={car.share} onChange={v => edit(i, 'share', v)}
          hint={joint ? 'For equal ownership, enter 50 in both fields.' : 'Use 100 if you own it alone. Adjust for co-owners.'} />
        {joint && <Amount percent label="Spouse’s ownership share" value={car.spouse}
          onChange={v => edit(i, 'spouse', v)} hint="Enter 0 if your spouse owns none of this car." />}
      </div>
    </section>)}
    <button type="button" className={css.link} onClick={() => patch({
      cars: cars.length === 1 ? [...cars, blankCar(joint)] : [cars[0]],
    })}>{cars.length === 1 ? '+ Add a second vehicle' : 'Remove second vehicle'}</button>
  </>;
}

function RuleInfo({ rule }) {
  if (!rule) return null;
  const scope = {
    one: 'for one car per eligible filer',
    pool: 'shared across cars per eligible filer',
    household: 'shared across cars and spouses',
    louisiana: 'per qualifying ordinary car',
  };
  return <p className={css.hint}>
    <span className={css.limit}>{rule.name} {rule.limit ? '· ' + money(rule.limit) + ' ' + scope[rule.mode] : 'exemptions'}</span>
    {rule.note}
    {rule.generalMax && <> Up to {money(rule.generalMax)} per filer may be available across all eligible property.{rule.otherMax && <> The limit is {money(rule.otherMax)} if you are not head of the family.</>}</>}
    {rule.enhanced && <> The higher limit is {money(rule.enhanced)} if eligible.</>}
  </p>;
}

function Results({ result, input, rule }) {
  return <div className={styles.result}>
    {result.review ? <>
      <p>Equity in your share <strong className={styles.figure}>{cents(result.equity)}</strong></p>
      <p>{result.review} An unknown exemption does not mean zero protection.</p>
    </> : <>
      <p>Estimated protected equity <strong className={styles.figure}>{cents(result.protected)}</strong></p>
      <p><strong>{cents(result.uncovered)}</strong> falls outside this estimate. {result.uncovered > 0
        ? 'Other exemptions, including a wildcard you can use on different kinds of property, and selling costs may affect what is at risk.'
        : 'Your share has no uncovered equity under these assumptions.'}</p>
    </>}
    <p>{data.states[input.state].name} · {dateLabel(input.date)} · {input.joint ? 'Joint filing' : 'One filer'}</p>
    {result.rows.map((r, i) => <section key={i} className={css.car}>
      <h3>Vehicle {i + 1}</h3>
      <dl>
        <div><dt>Value less payoff</dt><dd>{cents(r.value)} − {cents(r.debt)}</dd></div>
        <div><dt>Positive equity</dt><dd>{cents(r.net)}</dd></div>
        <div><dt>Filing share ({r.interests.map((_, j) => input.cars[i][j ? 'spouse' : 'share'] + '%').join(' + ')})</dt><dd>{cents(r.equity)}</dd></div>
        {!result.review && <>
          <div><dt>Estimated protected</dt><dd>{cents(r.protected)}</dd></div>
          <div><dt>Outside this estimate</dt><dd>{cents(r.uncovered)}</dd></div>
        </>}
      </dl>
    </section>)}
    <RuleInfo rule={rule} />
    {!result.review && result.rows.length > 1 && <p>{rule.mode === 'one'
      ? 'We show the allocation that protects the most equity under these rules. A tie goes to the first car.'
      : 'Where vehicles share a limit, this example uses it on the first car first.'} Negative equity on one car never reduces the other car’s equity.</p>}
    <p>The estimate uses the ownership percentages you entered. Confirm title and community property rights, especially if only one spouse files. It excludes any additional wildcard, sale costs and other claims. An exemption won’t cancel a car loan or guarantee you can keep the car.</p>
    <details>
      <summary>Sources and assumptions</summary>
      {rule && <>
        <p>{rule.citation}</p>
        <ul>{rule.sources.map(url => <li key={url}><a href={url} target="_blank" rel="noreferrer">{new URL(url).hostname.replace(/^www\./,'')}</a></li>)}</ul>
      </>}
      <p><a href={data.federal.sources[0]} target="_blank" rel="noreferrer">11 U.S.C. § 522</a> explains domicile and the choice of exemption system. Check all of your property before choosing a system. This tool assumes no other vehicle uses the allowance.</p>
    </details>
  </div>;
}

export default function VehicleEstimator() {
  const [input, setInput] = useState(initial);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const heading = useRef(null);
  const alert = useRef(null);
  useEffect(() => { setInput(prev => ({ ...prev, date: today() })); }, []);
  const patch = values => {
    setError('');
    setInput(prev => ({ ...prev, answers: {}, ...values }));
  };
  const rule = input.residency === 'yes' ? getVehicleRule(input.state, input.date, input.system) : null;
  const questions = vehicleQuestions(rule, input);
  const result = estimateVehicle(input);
  const base = vehicleEquity(input);
  const title = ['Start with your equity', 'Which rules apply?', result.review ? 'Your vehicle equity' : 'How much could be protected?'][step];
  function go(next) {
    setError('');
    setStep(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'start' });
    });
  }
  function submit(e) {
    e.preventDefault();
    if (step === 2) return;
    let message;
    if (step === 0) {
      if (!input.state || !input.date || !input.residency) message = 'Select a state, filing date and permanent home answer.';
      else message = base.error;
    } else if (questions.some(q => q.options && !input.answers[q.key])) {
      message = 'Please answer each question. Choose “Not sure” if you need help.';
    } else message = result.error;
    if (message) {
      setError(message);
      requestAnimationFrame(() => alert.current?.focus());
    } else go(step + 1);
  }
  return <div className={styles.tool}>
    <header id="vehicle-guide" className={css.guideHeader}>
      <Banner />
      <div className={css.intro}>
        <p>Your equity is what your vehicle is worth minus what you owe on it. Estimate how much of that equity you could protect in bankruptcy for up to two cars or trucks.</p>
        <h2 id="vehicle-instructions">How to use this estimator</h2>
      </div>
      <ol className={styles.steps + ' ' + css.guide} aria-labelledby="vehicle-instructions">
        {steps.map(({ label, instruction }, i) => (
          <li key={label} aria-current={step === i ? 'step' : undefined} data-done={step > i}>
            <span aria-hidden="true">{i + 1}</span>{label}
            <p>{instruction}</p>
          </li>
        ))}
      </ol>
    </header>
    <div className={styles.body}>
      <form className={styles.main} onSubmit={submit} noValidate autoComplete="off">
        <h2 tabIndex={-1} ref={heading}>{title}</h2>
        {step === 0 && <VehicleFields input={input} patch={patch} />}
        {step === 1 && <>
          <RuleInfo rule={rule} />
          {!rule && <p>{input.residency === 'yes'
            ? 'That date falls outside our current tables. You can still see your equity.'
            : 'A move between states can change which law applies. We can show your equity while you confirm the rules.'}</p>}
          {questions.map(q => {
            const change = v => patch({ answers: { ...input.answers, [q.key]: v } });
            return <div key={q.key} className={css.block}>
              {q.options ? <Select {...q} value={input.answers[q.key]} change={change} />
                : <Amount {...q} value={input.answers[q.key]} onChange={change} />}
            </div>;
          })}
          <p>We use the share of equity owned by each filer. Check with an attorney if you have another vehicle, disputed ownership, or an unusual lien.</p>
        </>}
        {step === 2 && <Results input={input} result={result} rule={rule} />}
        {error && <p role="alert" tabIndex={-1} ref={alert} className={styles.error}>{error}</p>}
        <div className={styles.actions}>
          {step > 0 && <button type="button" onClick={() => go(step - 1)}>Back</button>}
          {step === 2 ? <>
            <button type="button" onClick={() => { setInput({ ...initial(), date: today() }); go(0); }}>Start over</button>
            <button type="button" className={styles.primary} onClick={() => window.print()}>Print</button>
          </> : <button type="submit" className={styles.primary}>{step ? 'See my estimate' : 'Check exemptions'} →</button>}
        </div>
      </form>
      <aside className={styles.ledger}>
        <h3>{step === 2 ? 'Your totals' : 'Your equity so far'}</h3>
        <dl>
          {input.cars.map((car, i) => <div key={i}>
            <dt>Vehicle {i + 1} share</dt>
            <dd>{cents(vehicleEquity({ cars: [car], joint: input.joint }).equity)}</dd>
          </div>)}
        </dl>
        <div className={styles.total}>Total filing share<strong>{cents(base.equity)}</strong></div>
        {step === 2 && !result.review ? <>
          {result.equity > 0 && <div className={styles.bar + ' ' + css.distribution} aria-hidden="true">
            <div style={{ width: (result.protected / result.equity * 100) + '%' }} />
          </div>}
          <dl>
            <div><dt>Protected</dt><dd>{cents(result.protected)}</dd></div>
            <div><dt>Outside estimate</dt><dd>{cents(result.uncovered)}</dd></div>
          </dl>
        </> : <small>Subtract what you owe from what each car is worth, then count only the part you own. A $20,000 car with a $12,000 payoff has $8,000 in equity.</small>}
        {step === 2 && data.states[input.state].federalChoice && rule &&
          <button type="button" className={css.link} onClick={() => {
            patch({ system: input.system === 'state' ? 'federal' : 'state' });
            go(['HI','MA'].includes(input.state) ? 0 : 1);
          }}>Try {input.system === 'state' ? 'federal' : 'state'} exemptions</button>}
      </aside>
    </div>
    <div className={styles.foot}>Last updated {dateLabel(data.updated)} · For education only. Confirm the rules for your filing date.</div>
  </div>;
}
