import React, { useEffect, useId, useRef, useState } from 'react';
import {
  validMedian, compiledOn, federal, jurisdictions, getHomesteadRule, homeEquity,
  homesteadQuestions, estimateHomestead,
} from '../../lib/exemptions/homestead.mjs';
import { editDollars } from '../../lib/exemptions/currencyInput.mjs';
import styles from './HomesteadEstimator.module.css';

const steps = ['Your home', 'Exemption rules', 'Your estimate'];
const money = n => n == null ? 'Pending' : n.toLocaleString('en-US', {
  style:'currency', currency:'USD', minimumFractionDigits:Number.isInteger(n) ? 0 : 2,
});
const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,10);
};
const dateLabel = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'});
const basicFields = ['state','filingDate','value','mortgage','liens','share'];

function Banner() {
  return (
    <div className={styles.banner}>
      <span>Yontz Law, PLLC.</span>
      <h1>Homestead Exemption Estimator</h1>
      <svg viewBox="0 0 430 145" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
        <g fill="none" stroke="#ffd79b" strokeWidth=".8">
          <circle cx="318" cy="72" r="67" opacity=".18" />
          <circle cx="318" cy="72" r="48" opacity=".4" />
        </g>
        <circle cx="318" cy="72" r="32" fill="#ffd398"/>
        <path fill="#7390ad" d="M0 132L160 84l33 2 45-24 19 3 22-12 26 18 20 9 39-18 13-1 53-25v109H0Z"/>
        <path fill="#42698e" d="M0 138l167-46 29 2 30-17 29 8 23-13 64 33 35-26 23-4 30-19v89H0Z"/>
        <path fill="#22486d" d="M0 140l105-23 98-21 60 26 84-11 61-27 22-1v62H0Z"/>
        <g fill="#0b2949">
          <path d="M0 144l142-21 34-7 68 13 50-8 57 3 79-21v42H0Z"/>
          <path d="M245 127V99l26-20 26 20v-8h37v34Z"/>
          <path d="M237 102l34-28h42l29 24h-48l-23-18-30 25Z"/>
          <path d="M380 122V91q-13 0-13-10V68a2 2 0 0 1 5 0v10q0 7 8 7V54a3 3 0 0 1 6 0v39q8 0 8-7V74a2 2 0 0 1 5 0v12q0 13-13 13v22Z"/>
        </g>
        <path fill="#ffcf91" d="M255 103h7v9h-7Zm12 0h7v9h-7Zm35 0h9v10h-9Zm13 0h9v10h-9Z"/>
      </svg>
    </div>
  );
}

function Amount({label, hint, value, onChange, percent}) {
  function changeAmount(event) {
    const field = event.currentTarget;
    if (percent) return onChange(field.value);
    const edit = editDollars(value ?? '', field.value, field.selectionStart, event.nativeEvent.inputType);
    onChange(edit.value);
    // Restore the caret after React updates the controlled input, even when
    // only a comma was deleted and the formatted value did not change.
    queueMicrotask(() => {
      if (field === document.activeElement && field.value === edit.value) {
        field.setSelectionRange(edit.caret, edit.caret);
      }
    });
  }
  return <label className={styles.field}>
    {label}
    <span className={styles.amount}>
      {!percent && <span aria-hidden="true">$</span>}
      <input type="text" inputMode="decimal" autoComplete="off" value={value ?? ''}
        onChange={changeAmount} maxLength={20} />
      {percent && <span>%</span>}
    </span>
    <small>{hint}</small>
  </label>;
}

function Question({question:q, value, change}) {
  const id = useId();
  if (q.options) return <label className={styles.field}>{q.label}
    <select value={value || ''} onChange={e => change(e.target.value)}>
      <option value="">Select a county</option>
      {q.options.map(option => <option key={option}>{option}</option>)}
    </select>
  </label>;
  if (q.money) return <Amount label={q.label} value={value} onChange={change}
    hint="Use the full-year county figure. If you don’t know it, leave this blank for an equity-only result." />;
  return <fieldset className={styles.question}>
    <legend>{q.label}</legend>
    <div>{[['yes','Yes'],['no','No'],['unsure','Not sure']].map(([key,label]) =>
      <label data-selected={value === key} key={key}>
        <input type="radio" name={id} checked={value === key} onChange={() => change(key)} />{label}
      </label>
    )}</div>
  </fieldset>;
}

function Ledger({equity}) {
  return <aside className={styles.ledger}>
    <h3>Home equity</h3>
    <dl>
      {['Home value','Mortgage','Other liens','Total equity','Your share'].map((label,i) => {
        const key = ['value','mortgage','liens','equity','share'][i];
        return <div key={label}>
          <dt>{label}</dt>
          <dd>{!equity ? '—' : key === 'share' ? equity.share + '%' : money(equity[key])}</dd>
        </div>;
      })}
    </dl>
    <div className={styles.total}>Your equity<strong>{equity ? money(equity.owned) : '—'}</strong></div>
    <small>We subtract the mortgage and other liens from the home’s value, then apply your ownership percentage.</small>
  </aside>;
}

function Result({result, input}) {
  const {rule, period, equity, status, covered, excess, limit, reasons} = result;
  const review = status === 'review';
  const federalOnly = period?.kind === 'federalOption';
  return <div className={styles.result}>
    <p>{rule.name}{input.county ? ' · ' + input.county : ''} · {dateLabel(input.filingDate)}</p>
    {review ? <>
      <h3>Check these details before using an exemption amount</h3>
      <ul>{reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
      <p>Your share of the equity is {money(equity.owned)}. The amount protected is still undetermined.</p>
    </> : <>
      <h3>{federalOnly ? 'Federal exemption comparison' : 'Estimated equity within the exemption'}</h3>
      <strong className={styles.figure}>{money(covered)}</strong>
      {equity.owned > 0 && <div className={styles.bar} aria-hidden="true">
        <div style={{width:(100 * covered / equity.owned) + '%'}} />
      </div>}
      <dl>
        <div><dt>{federalOnly ? 'Federal limit' : 'State or district limit'}</dt>
          <dd>{status === 'uncapped' ? 'No dollar cap' : money(limit)}</dd></div>
        <div><dt>Equity above the limit</dt><dd>{money(excess)}</dd></div>
      </dl>
      {result.alternateLimit && result.alternateLimit !== limit && <p>
        Using December-to-December inflation instead would give a limit of {money(result.alternateLimit)}.
        Confirm which adjustment applies before relying on the result.
      </p>}
      <p>{equity.owned === 0 ? 'Your figures show no positive equity in your share of the home.'
        : excess > 0 ? 'Ask a bankruptcy attorney to review the amount above the limit. Selling costs and other exemptions may affect it.'
        : 'Your share fits within the estimated limit. This alone cannot tell you whether you can keep the home.'}</p>
    </>}
    {period && <p>{period.note ?? rule.note}</p>}
    <p>This estimate covers one owner and one home. It excludes selling costs, other exemptions and any decision about whether a lien can be removed. A homestead exemption does not cancel your mortgage.</p>
    <details>
      <summary>Sources and limits</summary>
      <p>{rule.citation}</p>
      <ul>{rule.sources.map(url => <li key={url}><a href={url} target="_blank" rel="noreferrer">{new URL(url).hostname.replace(/^www\./,'')}</a></li>)}</ul>
      <p><a href={federal.source} target="_blank" rel="noreferrer">11 U.S.C. § 522</a> covers domicile, federal exemptions and limits on state exemptions. Recent acquisitions, transfers and certain debts can reduce protection. See the <a href={federal.adjustmentSource} target="_blank" rel="noreferrer">federal dollar adjustments</a>. Where a choice exists, compare the complete state and federal systems separately.</p>
      <small>Data compiled {dateLabel(compiledOn)}. Confirm the law for your filing date.</small>
    </details>
  </div>;
}

export default function HomesteadEstimator() {
  const [input,setInput] = useState({});
  const [step,setStep] = useState(0);
  const [error,setError] = useState('');
  const heading = useRef(null);
  const errorBox = useRef(null);
  useEffect(() => { setInput({filingDate:today()}); }, []);
  const { rule, period } = getHomesteadRule(input.state, input.filingDate);
  const equity = homeEquity(input);
  const questions = homesteadQuestions(input);
  const update = (key,value) => {
    setError('');
    setInput(prev => {
      const next = {...prev,[key]:value};
      if (['state','filingDate','share'].includes(key)) {
        return Object.fromEntries(basicFields.map(k => [k,next[k]]));
      }
      for (const q of homesteadQuestions(prev)) {
        if (!homesteadQuestions(next).some(x => x.key === q.key)) delete next[q.key];
      }
      return next;
    });
  };
  function navigate(n) {
    setError('');
    setStep(n);
    requestAnimationFrame(() => heading.current?.focus());
  }
  function fail(message) {
    setError(message);
    requestAnimationFrame(() => errorBox.current?.focus());
  }
  function submit(e) {
    e.preventDefault();
    if (!step) {
      if (!rule || !input.filingDate) return fail('Select the state and enter the filing date.');
      if (!equity) return fail('Enter a positive home value, both balances (0 if none) and an ownership percentage above 0 and up to 100. Use no more than two decimal places for dollars.');
      return navigate(period ? 1 : 2);
    }
    if (questions.some(q => q.money && input[q.key]?.trim() && !validMedian(input[q.key]))) {
      return fail('Enter a positive county median in dollars or leave the field blank if you do not know it.');
    }
    if (questions.some(q => !q.money && !input[q.key])) return fail('Answer each question. Choose “Not sure” if you need help.');
    navigate(2);
  }
  const amount = (key,label,hint) => <Amount label={label} hint={hint} value={input[key]}
    percent={key === 'share'} onChange={v => update(key,v)} />;
  return <section className={styles.tool} aria-label="Homestead exemption estimator">
    <Banner />
    <ol className={styles.steps}>
      {steps.map((label,i) => <li key={label} aria-current={i === step ? 'step' : undefined} data-done={i < step}>
        <span>{i < step ? '✓' : i + 1}</span>{label}
      </li>)}
    </ol>
    <div className={styles.body}>
      <div className={styles.main}>
        <h2 tabIndex={-1} ref={heading}>{['How much of the home do you own?', 'Which rules apply to your home?', 'Your homestead estimate'][step]}</h2>
        {step === 2 ? <Result result={estimateHomestead(input)} input={input} /> :
          <form onSubmit={submit} autoComplete="off">
            {step === 0 ? <>
              <p>Estimate how much of your home equity a bankruptcy exemption could protect. Use the full property value and loan balances, even if you own only part of the home.</p>
              <div className={styles.fields}>
                <label className={styles.field}>Where is the home?
                  <select value={input.state || ''} onChange={e => update('state',e.target.value)}>
                    <option value="">Choose a state or D.C.</option>
                    {jurisdictions.map(({code,name}) => <option value={code} key={code}>{name}</option>)}
                  </select>
                </label>
                <label className={styles.field}>Expected filing date
                  <input type="date" value={input.filingDate || ''} onChange={e => update('filingDate',e.target.value)} />
                </label>
                {amount('value','Estimated home value','What it could sell for today.')}
                {amount('mortgage','Mortgage balance','Include all home loans. Enter 0 if paid off.')}
                {amount('liens','Other liens','Exclude loans already counted. Enter 0 if none.')}
                {amount('share','Your ownership share','Enter 100 if you own it alone or 50 if you own half.')}
              </div>
              {rule && !period && <p role="status">We can show equity only. This filing date is outside the available {rule.name} data.</p>}
            </> : <>
              <p>{rule.name} · {dateLabel(input.filingDate)} · Your interest only</p>
              {questions.map(q => <Question key={q.key} question={q} value={input[q.key]} change={v => update(q.key,v)} />)}
            </>}
            {error && <p className={styles.error} tabIndex={-1} role="alert" ref={errorBox}>{error}</p>}
            <div className={styles.actions}>
              {step === 1 && <button type="button" onClick={() => navigate(0)}>← Back</button>}
              <button type="submit" className={styles.primary}>{step ? 'See my estimate' : rule && !period ? 'See my equity' : 'Continue'} →</button>
            </div>
          </form>}
        {step === 2 && <div className={styles.actions}>
          <button onClick={() => navigate(period ? 1 : 0)}>← Edit answers</button>
          <button onClick={() => {setInput({filingDate:today()}); navigate(0);}}>Start over</button>
          <button className={styles.primary} onClick={() => window.print()}>Print estimate</button>
        </div>}
      </div>
      <Ledger equity={equity} />
    </div>
    <div className={styles.foot}>For education only. This estimate is not legal advice or a prediction of what a trustee will do.</div>
  </section>;
}
