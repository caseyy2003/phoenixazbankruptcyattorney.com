import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CHAPTER13_INTAKE_SCHEMA, TAX_TYPE_OPTIONS, SCHEDULE_J_FIELDS,
  createInitialChapter13Form, updateFilingHousehold, newProperty, newVehicle, newTax,
} from '../../lib/chapter13/estimatorSchema';
import { calculateChapter13Estimate, determinePlanTerm, getRealEstateTreatment } from '../../lib/chapter13/calculations';
import { validateChapter13Step, validateChapter13Form } from '../../lib/chapter13/validation';
import { getMedianForState, MEDIAN_STATES, MEDIAN_VERIFIED_AS_OF } from '../../lib/means-test/medianRepository';
import { SUPPORTED_FROM } from '../../lib/means-test/tablePeriods';
import { getIncomeLookbackPeriod } from '../../lib/means-test/dateHelpers';
import { planHomestead, refreshHomestead } from '../../lib/chapter13/homestead.mjs';
import { planVehicles, refreshVehicles } from '../../lib/chapter13/vehicles.mjs';
import { federal } from '../../lib/exemptions/homestead.mjs';
import { editDollars } from '../../lib/exemptions/currencyInput.mjs';
import styles from './Chapter13PlanPaymentEstimator.module.css';

const STEP_TITLES = CHAPTER13_INTAKE_SCHEMA.map((s) => s.title);
const currency = (value) => Number(value || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const localDate = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};
const yes = (value) => value === 'yes';
const getPath = (obj, path) => path.split('.').reduce((value, segment) => value?.[segment], obj);
const copy = (obj) => JSON.parse(JSON.stringify(obj));

function displayNumber(value) {
  const raw = String(value ?? '');
  // Preserve incomplete input (including the decimal point) and let validation
  // catch invalid input rather than silently converting -100 into +100.
  if (!/^\d+(\.\d*)?$/.test(raw)) return raw;
  const [whole, fraction] = raw.split('.');
  const formatted = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction === undefined ? formatted : `${formatted}.${fraction}`;
}

const STEP_HEADINGS = [
  'Tell us about your household', 'Tell us about your income', 'Your primary residence',
  'Other real estate', 'Your vehicles', 'Taxes and support', 'Other nonexempt assets',
  'Attorney and trustee fees', 'Your monthly budget', 'Your Chapter 13 estimate',
];

function CalculatorHeader() {
  return (
    <div className={styles.masthead}>
      <div className={styles.brand}>Yontz Law, PLLC.</div>
      <h2>Chapter 13 Plan Payment Calculator</h2>
      <div className={styles.coverage}>All 50 states + Washington, D.C.</div>
      <svg className={styles.ridge} viewBox="0 0 430 128" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
        <g fill="none" stroke="#ffd19a" strokeWidth="0.7">
          <circle cx="322" cy="70" r="63" opacity=".17" />
          <circle cx="322" cy="70" r="45" opacity=".35" />
        </g>
        <circle cx="322" cy="70" r="31" fill="#ffcf91" />
        <path fill="#6685a4" d="M0 122L124 73l33 4 54-23 18 4 31-13 12 1 20 10 15 5 15 12 29-11 15-3 24-14 21-5 19-11v100H0Z" />
        <path fill="#42678c" d="M0 126l123-40 27 5 56-25 13 3 27-14 15-2 36 21 27 12 32-16 30-7 22-15 22-2v83H0Z" />
        <path fill="#284e74" d="M0 120l116-30 47 4 57-17 32-2 30 9 23 12 36-9 35-19 23 3 31-16v74H0Z" />
        <path fill="#16395d" d="M0 123l139-15 24-8 17-2 25-10 26 4 10-3 40 16 27 3 42-11 34-16 46-11v59H0Z" />
        <path fill="#0c2746" d="M0 128l188-15 36-5 48 4 28 8 42-9 28-3 60-16v37H0Z" />
      </svg>
    </div>
  );
}

function NumberField({ label, value, onChange, helper, error, integer = false, path = '' }) {
  const percent = /\.(ownershipPercent|spouseOwnershipPercent|planInterestRate|trusteePercent)$/.test(path);
  function changeNumber(event) {
    const field = event.currentTarget;
    if (path.startsWith('vehicles.items.') && percent) return onChange(field.value.trim());
    if (!/^(primaryResidence|vehicles)\./.test(path) || integer || percent) {
      return onChange(field.value.replace(/,/g, '').trim());
    }
    const edit = editDollars(displayNumber(value), field.value, field.selectionStart, event.nativeEvent.inputType);
    // Keep the existing ungrouped form state, but let validation reject malformed pastes.
    const valid = /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$/.test(edit.value);
    onChange(valid ? edit.value.replace(/,/g, '') : edit.value);
    queueMicrotask(() => {
      if (field === document.activeElement && field.value === edit.value) field.setSelectionRange(edit.caret, edit.caret);
    });
  }
  const monthly = /^(currentMonthlyIncome|netMonthlyIncome|budget\.)|\.(monthlyPayment|monthlyMortgagePayment|defaultedMonthlyPayment)$/.test(path);
  const unit = percent ? '%' : monthly ? '/ month' : path === 'householdSize' ? (Number(value) === 1 ? 'person' : 'people') : '';
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <span className={styles.inputBox} data-invalid={!!error}>
        {!integer && !percent && <span aria-hidden="true">$</span>}
        <input value={displayNumber(value)} onChange={changeNumber}
          type="text" inputMode={integer ? 'numeric' : 'decimal'} aria-invalid={!!error} />
        {unit && <span aria-hidden="true">{unit}</span>}
      </span>
      {helper && <span className={styles.hint}>{helper}</span>}
      {error && <span className={styles.error}>{error}</span>}
    </label>
  );
}

function SelectField({ label, value, onChange, options, helper, path, error }) {
  if (Array.isArray(options[0]) && (options.length === 2 || options[2]?.[0] === 'unsure')) {
    return (
      <fieldset className={styles.field}>
        <legend className={styles.label}>{label}</legend>
        <div className={path === 'filingType' ? styles.filingChoices : options.length === 3 ? styles.threeChoices : styles.choices}>
          {options.map(([key, name]) => (
            <label className={styles.choice} key={key} data-selected={value === key}>
              <input type="radio" name={path} value={key} checked={value === key} onChange={() => onChange(key)} />
              {name}
            </label>
          ))}
        </div>
        {helper && <span className={styles.hint}>{helper}</span>}
      </fieldset>
    );
  }
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        required={path === 'state'} aria-invalid={error ? true : undefined}>
        {options.map((option) => {
          const [key, name] = Array.isArray(option) ? option : [option, option];
          return <option key={key} value={key}>{name}</option>;
        })}
      </select>
      {error && <span className={styles.error}>{error}</span>}
      {helper && <span className={styles.hint}>{helper}</span>}
    </label>
  );
}

function DateField({ label, value, onChange, min, max, helper }) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <input type="date" value={value} onChange={(e) => onChange(e.target.value)} min={min} max={max} />
      {helper && <span className={styles.hint}>{helper}</span>}
    </label>
  );
}

function StepProgress({ step, goBackTo }) {
  return (
    <nav className={styles.rail} aria-label="Calculator steps">
      <div className={styles.sticky}>
        <div className={styles.progressText} aria-live="polite">
          <strong>Step {step + 1} of {STEP_TITLES.length}</strong>
          <span>{STEP_TITLES[step]}</span>
        </div>
        <progress aria-label="Calculator progress" value={step + 1} max={STEP_TITLES.length} />
        <ol>
          {STEP_TITLES.map((title, i) => (
            <li key={title} className={i === step ? styles.active : i < step ? styles.done : undefined} aria-current={i === step ? 'step' : undefined}>
              {i < step ? (
                <button type="button" onClick={() => goBackTo(i)} aria-label={`Edit step ${i + 1}, ${title}`}>
                  <span aria-hidden="true">✓</span>{title}
                </button>
              ) : <div><span aria-hidden="true">{i + 1}</span>{title}</div>}
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

function PaymentBreakdown({ totals, drivers, months }) {
  // Only include distributions in the minimum. Asset equity and the liquidation
  // test are inputs to the unsecured distribution, not additional distributions.
  const parts = [
    ['Mortgage payments and arrears', (drivers.homeConduitMonthly + drivers.otherConduitMonthly) * months + drivers.homeArrearsToCure + drivers.otherRealEstateArrears, '#1c609d'],
    ['Vehicle loans and arrears', drivers.vehicleSecuredTreatment + drivers.vehicleArrearsToCure, '#138687'],
    ['Priority, secured and unclassified taxes', drivers.priorityTaxDebt + drivers.securedTaxDebt + drivers.uncertainTaxDebt, '#507ac4'],
    ['Other priority debt and support arrears', drivers.otherPriorityDebt + drivers.domesticSupportArrears, '#765da8'],
    ['General unsecured claims', totals.minimumScenarioUnsecuredPaid, '#449cbb'],
    ['Attorney fees', drivers.unpaidAttorneyFees, '#d69246'],
    ['Trustee fee', drivers.trusteeAddedAmount, '#8396ac'],
  ].filter(([, amount]) => amount > 0);
  if (!parts.length) return null;
  return (
    <div className={styles.breakdown}>
      <h4>Where your minimum payment goes</h4>
      <div className={styles.bar} aria-hidden="true">
        {parts.map(([label, amount, color]) => <span key={label} style={{ flexGrow: amount / totals.grossPlanBase, backgroundColor: color }} />)}
      </div>
      <dl>
        {parts.map(([label, amount, color]) => (
          <div key={label}><dt><i aria-hidden="true" style={{ backgroundColor: color }} />{label}</dt><dd>{currency(amount / months)}</dd></div>
        ))}
      </dl>
      <small>Monthly averages. Rounding may cause a difference of a few cents.</small>
    </div>
  );
}

function VehicleSummary({ result }) {
  const { rule, rows, manual, equity, uncovered } = result;
  const basis = !equity ? 'No positive vehicle equity' : manual ? 'Confirmed amounts you entered'
    : rule.name + ' vehicle exemption';
  return <div className={styles.homeSummary}>
    <strong>{basis}</strong>
    <dl className={styles.detailRows}>
      {rows.map((row, i) => <React.Fragment key={i}>
        <div><dt>Vehicle {i + 1} · Your share after loans and liens</dt><dd>{currency(row.equity / 100)}</dd></div>
        <div><dt>Estimated protected equity</dt><dd>{currency(row.protected / 100)}</dd></div>
        {rows.length > 1 && <div><dt>Remaining equity in vehicle {i + 1}</dt><dd>{currency(row.uncovered / 100)}</dd></div>}
      </React.Fragment>)}
      <div><dt>Vehicle equity used in the liquidation test</dt><dd>{currency(uncovered / 100)}</dd></div>
    </dl>
    {uncovered > 0 && <p>This equity may increase the minimum paid to unsecured creditors. It is not a monthly charge or a payment on your car loan.</p>}
    {!manual && equity > 0 && <>
      <p>{rule.note} Additional exemptions, including unused wildcard amounts, may change your result.</p>
      <p>{rule.citation} · {rule.sources.map((url, i) =>
        <React.Fragment key={url}>{i > 0 && ' · '}<a href={url} target="_blank" rel="noreferrer">{new URL(url).hostname.replace(/^www\./, '')}</a></React.Fragment>)}</p>
    </>}
  </div>;
}

function VehicleExemptionFields({ form, select, number }) {
  const result = planVehicles(form);
  const { rows, equity, manual, manualReason, lockedSystem, rule, questions, residency } = result;
  if (!rows.length || rows.length !== form.vehicles.items.length) return null;
  return (
    <section className={styles.panel} aria-label="Vehicle exemptions">
      <h4>How much vehicle equity is protected?</h4>
      {equity > 0 && <>
        <p className={styles.hint}>Your share after loans and liens is {currency(equity / 100)}.
          {!manual && ' We consider your vehicles together so the same exemption isn’t used twice.'}</p>
        {manualReason ? <p className={styles.callout}>{manualReason}</p> :
          select('vehicles.exemptionMode', 'How should we calculate your vehicle exemption?',
            [['estimate', 'Estimate it for me'], ['manual', 'Enter an amount']])}
        {manual ? <>
          <p className={styles.hint}>Use the same exemption system as your other property. Allocate any shared allowance only once across all vehicles.</p>
          {rows.map((row, i) => row.equity > 0 && number(`vehicles.items.${i}.exemptAmount`,
            `Vehicle ${i + 1} · Protected equity`,
            `Enter the confirmed amount up to ${currency(row.equity / 100)}. Enter 0 only if none is protected.`))}
        </> : <>
          {lockedSystem ? <p className={styles.hint}>We used your permanent home answer and the same {lockedSystem === 'federal' ? 'federal' : form.state} exemption system as your home estimate.</p>
            : select('vehicles.residency', `Has ${form.state} been your permanent home for all 730 days before filing?`,
              [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']])}
          {residency === 'yes' && <>
            {result.canChoose && select('vehicles.system', 'Which exemption system are you using?',
              [['state', form.state], ['federal', 'Federal']],
              'Use one system for both spouses and all property. Check any amounts you entered manually.')}
            {rule?.limit && result.uncovered == null && <p className={styles.hint}>{rule.name} base exemption · {currency(rule.limit)}. {rule.note}</p>}
            {result.wholesale && rows.map((row, i) => row.equity > 0 && number(`vehicles.items.${i}.wholesaleValue`,
              `Vehicle ${i + 1} · Wholesale resale value`, 'Use a wholesale guide for the exemption. Your original value still applies to the loan.'))}
            {questions.map(q => {
              const path = 'vehicles.answers.' + q.key;
              if (!q.options) return number(path, q.label, q.key === 'used'
                ? 'Enter the amount already claimed for other property. Enter 0 if none.'
                : 'Use the amount still available after other property. Enter 0 if none remains.');
              const options = Object.entries(q.options);
              return select(path, q.label, q.options.yes ? options : [['', 'Choose an option'], ...options]);
            })}
          </>}
          {result.review && <p role="status" className={styles.callout}>{result.review} Once you confirm the amount, choose “Enter an amount” above.</p>}
        </>}
        <p className={styles.hint}>For a separate comparison, open the <a href="/vehicle-exemption-estimator" target="_blank" rel="noreferrer">Vehicle Exemption Estimator</a>.</p>
      </>}
      <div aria-live="polite">
        {result.uncovered != null && <VehicleSummary result={result} />}
      </div>
    </section>
  );
}

function HomesteadSummary({ home, state }) {
  const { rule, period, equity, limit, covered, excess, status, county, minimumLimit } = home;
  const federalOnly = period?.kind === 'federalOption';
  const basis = status === 'manual' ? 'Amount you entered' : status === 'none' ? 'No positive equity'
    : federalOnly ? 'Federal exemption' : [state, county].filter(Boolean).join(' · ');
  return (
    <div className={styles.homeSummary}>
      <strong>{basis}</strong>
      <dl className={styles.detailRows}>
        <div><dt>Your share of home equity</dt><dd>{currency(equity.owned)}</dd></div>
        {period && <div><dt>{period.provisional ? 'Projected exemption limit' : 'Estimated exemption limit'}</dt><dd>{status === 'uncapped' ? 'No dollar cap' : minimumLimit ? 'At least ' + currency(minimumLimit) : currency(limit)}</dd></div>}
        <div><dt>Estimated protected equity</dt><dd>{currency(covered)}</dd></div>
        <div><dt>Home equity used in the liquidation test</dt><dd>{currency(excess)}</dd></div>
      </dl>
      {excess > 0 && <p>This amount can raise the minimum paid to unsecured creditors. It is not an extra monthly payment.</p>}
      {period && <>
        <p>{period.note ?? rule.note}</p>
        <p>{rule.citation} · {rule.sources.map((url, i) =>
          <React.Fragment key={url}>{i > 0 && ' · '}<a href={url} target="_blank" rel="noreferrer">{new URL(url).hostname.replace(/^www\./, '')}</a></React.Fragment>)}</p>
      </>}
    </div>
  );
}

function HomesteadFields({ form, select, number }) {
  const home = planHomestead(form);
  if (!home.equity) return <p className={styles.hint}>Enter your home value, ownership share and any loan balances to see your estimated home equity.</p>;
  const manual = form.primaryResidence.exemptionMode === 'manual';
  return (
    <section className={styles.panel} aria-label="Homestead exemption">
      <h4>How much home equity is protected?</h4>
      {home.equity.owned > 0 && <>
        <p className={styles.hint}>Your share of the equity is {currency(home.equity.owned)}. We use your state and filing date to estimate how much you can protect.</p>
        {select('primaryResidence.exemptionMode', 'How should we calculate your exemption?',
          [['estimate', 'Estimate it for me'], ['manual', 'Enter an amount']])}
        {manual ? number('primaryResidence.exemptAmount', 'Protected home equity',
          'Use the amount you confirmed for this case, after liens and ownership share. Enter 0 only if none is protected.') : <>
          {home.period && <p className={styles.hint}>We use {home.period.kind === 'federalOption' ? 'the federal option if available' : 'the exemption for ' + form.state}. If you use another exemption system, enter the protected amount yourself.</p>}
          {home.questions.map(q => {
            const path = 'primaryResidence.homestead.' + q.key;
            if (q.money) return number(path, q.label, 'Use the full-year county figure. If you don’t know it, confirm your protected amount before continuing.');
            if (q.options) return select(path, q.label, [['', 'Select a county'], ...q.options]);
            return select(path, q.label, [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']]);
          })}
          {home.status === 'review' && <div className={styles.callout} role="status">
            {home.error}{' '}
            {home.period?.annualSource && <><a href={home.period.annualSource} target="_blank" rel="noreferrer">Check Washington’s annual county prices</a>.{' '}</>}
            Once you confirm how much is protected, choose “Enter an amount” above.
          </div>}
        </>}
      </>}
      <div aria-live="polite">
        {home.excess != null && <HomesteadSummary home={home} state={form.state} />}
      </div>
    </section>
  );
}

function Results({ estimate, data, resultRef }) {
  const { planTerm, totals, drivers, feasibility, uncertaintyFlags } = estimate;
  const isAffordable = feasibility.shortfall < 0.000001;
  const rows = [
    ['Estimated plan length', `${planTerm.planLengthMonths} months`],
    ['Median-based commitment period', `${planTerm.commitmentMonths} months (${planTerm.medianComparison === 'under_median' ? 'below median' : 'at or above median'})`],
    ['Annualized qualifying income', currency(planTerm.annualGross)],
    [`Median income benchmark (household of ${planTerm.householdSize})`, currency(planTerm.medianAnnual)],
    ['Median income data effective', planTerm.period.medianEffective],
    ['Expected filing date', data.filingDate],
    ['Minimum estimated trustee payment per month', currency(totals.requiredFeasiblePayment)],
    ['Available monthly cash after direct expenses', currency(totals.netIncomeAfterScheduleJ)],
    ['Monthly budget shortfall', currency(feasibility.shortfall)],
    ['Budget-based trustee payment (if the minimum can be funded)', isAffordable ? currency(totals.probableUserPayment) : 'Not funded by the stated budget'],
    ['Monthly payment funding all modeled claims', currency(totals.fullPayment)],
    ['Total estimated direct monthly expenses', currency(totals.scheduleJTotalExpenses)],
    ['Ongoing loans paid directly each month (already included in expenses)', currency(drivers.directMortgageMonthly + drivers.vehicleDirect)],
    ['Regular mortgage payments through trustee per month (included in plan)', currency(drivers.homeConduitMonthly + drivers.otherConduitMonthly)],
    ['Estimated net distributions required', currency(totals.netBaseAmount)],
    ['Estimated gross plan funding', currency(totals.grossPlanBase)],
    ['General trustee fee assumption', `${(totals.trusteeRate * 100).toFixed(2)}%`],
    ['Minimum estimated trustee payment at 36 months', `${currency(totals.estimatedMonthlyAt36)}${planTerm.commitmentMonths === 60 ? ' (assumes 100% of allowed unsecured claims)' : ''}`],
    ['Minimum estimated trustee payment at 60 months', `${currency(totals.estimatedMonthlyAt60)}${planTerm.commitmentMonths === 36 ? ' (extension subject to court approval for cause)' : ''}`],
  ];
  return (
    <div ref={resultRef} className={styles.results}>
      <div className={styles.amount}>
        <div>Estimated minimum plan payment</div>
        <strong>{currency(totals.requiredFeasiblePayment)}</strong> <span>/ month</span>
        {estimate.missingProjectedIncome && (
          <p className={styles.incomeWarning} role="note">
            <strong>Your payment could be higher.</strong>{' '}
            This estimate doesn’t include projected disposable income. That amount can differ from the cash left in your monthly budget.
          </p>
        )}
        {isAffordable && totals.probableUserPayment > totals.requiredFeasiblePayment &&
          <p>Under your entered budget, payments could reach {currency(totals.probableUserPayment)} per month.</p>}
      </div>
      <dl className={styles.metrics}>
        <div><dt>Estimated plan length</dt><dd>{planTerm.planLengthMonths} months</dd></div>
        <div><dt>Monthly cash after direct expenses</dt><dd>{currency(totals.netIncomeAfterScheduleJ)}</dd></div>
      </dl>
      <div className={styles.status} data-outcome={feasibility.outcome}>
        <strong>{!isAffordable ? `Monthly shortfall of ${currency(feasibility.shortfall)}` : feasibility.outcome === 'borderline' ? 'Tight budget' : 'Within your budget'}</strong>
        {feasibility.message}
      </div>
      <PaymentBreakdown totals={totals} drivers={drivers} months={planTerm.planLengthMonths} />
      <h4>Plan and budget details</h4>
      <dl className={styles.detailRows}>
        {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      {drivers.homestead && <>
        <h4>Home equity and your plan</h4>
        <HomesteadSummary home={drivers.homestead} state={data.state} />
      </>}
      {drivers.vehicleExemptions.rows.length > 0 && <>
        <h4>Vehicle equity and your plan</h4>
        <VehicleSummary result={drivers.vehicleExemptions} />
      </>}
      <h4>Major payment drivers over the plan term</h4>
      <ul style={{ paddingLeft: '1.2rem' }}>
        <li>Mortgage arrears to cure: {currency(drivers.homeArrearsToCure + drivers.otherRealEstateArrears)}</li>
        <li>Ongoing mortgage payments through the trustee: {currency((drivers.homeConduitMonthly + drivers.otherConduitMonthly) * planTerm.planLengthMonths)}</li>
        <li>Vehicle secured claims including estimated plan interest and separately cured arrears: {currency(drivers.vehicleSecuredTreatment + drivers.vehicleArrearsToCure)}</li>
        <li>Priority tax claims entered: {currency(drivers.priorityTaxDebt)}</li>
        <li>Secured tax claims entered: {currency(drivers.securedTaxDebt)}</li>
        <li>Unclassified taxes reserved at face value: {currency(drivers.uncertainTaxDebt)}</li>
        <li>Other priority debt and past-due domestic support: {currency(drivers.otherPriorityDebt + drivers.domesticSupportArrears)}</li>
        <li>Estimated unpaid attorney fees: {currency(drivers.unpaidAttorneyFees)}</li>
        <li>Estimated nonexempt equity: {currency(drivers.grossNonExempt)} (primary home: {currency(drivers.homeNonExempt)}, other real estate: {currency(drivers.otherRealEstateNonExempt)}, vehicles: {currency(drivers.vehicleEquity)}, other assets: {currency(drivers.userNonExemptAssets)})</li>
        <li>Estimated liquidation-test distribution to general unsecured creditors: {currency(drivers.bestInterestFloor)}</li>
        <li>Estimated trustee fee reserve: {currency(drivers.trusteeAddedAmount)}</li>
      </ul>
      <h4>General unsecured debt estimate</h4>
      <ul style={{ paddingLeft: '1.2rem' }}>
        <li>General unsecured claims modeled, including estimated vehicle deficiencies and nonpriority tax claims: {currency(totals.totalGeneralUnsecuredDebt)}</li>
        <li>Estimated unsecured distribution at the minimum payment: {currency(totals.minimumScenarioUnsecuredPaid)}</li>
        <li>Estimated unsecured balance not paid at the minimum: {currency(totals.minimumScenarioUnsecuredRemaining)}</li>
        {isAffordable && <>
          <li>Estimated unsecured distribution at the budget-based payment: {currency(totals.budgetScenarioUnsecuredPaid)}</li>
          <li>Estimated unsecured balance not paid at the budget-based payment: {currency(totals.budgetScenarioUnsecuredRemaining)}</li>
        </>}
      </ul>
      <p>Unpaid balances are not necessarily dischargeable. The calculator does not decide which debts qualify for discharge.</p>
      <div className={styles.assumptions}>
        <strong>Important assumptions:</strong>
        <ul style={{ margin: '8px 0 0', paddingLeft: '1.2rem' }}>
          {uncertaintyFlags.map((note) => <li key={note}>{note}</li>)}
          {planTerm.medianProvisional && <li>Future filing-date estimate using median tables verified on {planTerm.medianVerifiedAsOf}. Confirm the table effective on your actual filing date.</li>}
        </ul>
      </div>
      <p style={{ fontSize: 13 }}>
        References: <a href={planTerm.source} target="_blank" rel="noreferrer">U.S. Trustee median income</a>
        {' · '}<a href="https://uscode.house.gov/us/usc/t11/s1325/" target="_blank" rel="noreferrer">11 U.S.C. § 1325</a>
        {' · '}<a href="https://uscode.house.gov/us/usc/t11/s1322/" target="_blank" rel="noreferrer">11 U.S.C. § 1322</a>
        {' · '}<a href="https://uscode.house.gov/us/usc/t28/s586/" target="_blank" rel="noreferrer">28 U.S.C. § 586</a>
        {(drivers.homestead || drivers.vehicleExemptions.rows.length > 0) && <>{' · '}<a href={federal.source} target="_blank" rel="noreferrer">11 U.S.C. § 522</a></>}
        {data.state === 'Arizona' && <>{' · '}<a href="https://www.azb.uscourts.gov/rule-2084-4" target="_blank" rel="noreferrer">Arizona LBR 2084-4</a></>}
      </p>
      <p className={styles.callout}>This calculator provides an educational estimate only. It is not legal advice. Actual plan payments depend on your full financial picture, local court practice, trustee requirements, claims filed and other case-specific factors.</p>
    </div>
  );
}

export default function Chapter13PlanPaymentEstimator({ onStateChange }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(() => createInitialChapter13Form());
  const [errors, setErrors] = useState({});
  const resultRef = useRef(null);
  const layoutRef = useRef(null);
  const headingRef = useRef(null);
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    headingRef.current?.focus({ preventScroll: true });
    if (layoutRef.current?.getBoundingClientRect().top < 70) {
      layoutRef.current.scrollIntoView({ block: 'start' });
    }
  }, [step]);
  useEffect(() => {
    setForm((previous) => previous.filingDate ? previous : { ...previous, filingDate: localDate() });
  }, []);
  const standards = useMemo(() => getMedianForState(form.state, form.filingDate || MEDIAN_VERIFIED_AS_OF), [form.state, form.filingDate]);
  const term = useMemo(() => determinePlanTerm(form), [form.state, form.filingDate, form.householdSize, form.currentMonthlyIncome]);
  const estimate = useMemo(() => step === STEP_TITLES.length - 1 && Object.keys(validateChapter13Form(form)).length === 0
    ? calculateChapter13Estimate(form) : null, [form, step]);

  function update(path, value) {
    if (path === 'state') onStateChange?.(value);
    setForm((previous) => {
      const next = copy(previous);
      if (path === 'filingType' || path === 'householdSize') {
        if (path === 'filingType' && previous.filingType !== value) {
          refreshHomestead(next, path);
          refreshVehicles(next, path);
        }
        return updateFilingHousehold(next, path, value);
      }
      const parts = path.split('.');
      let obj = next;
      for (let i = 0; i < parts.length - 1; i += 1) obj = obj[parts[i]];
      obj[parts[parts.length - 1]] = value;
      refreshHomestead(next, path);
      refreshVehicles(next, path);
      if (path.startsWith('budget.') && path !== 'budget.projectedUnsecuredMonthly') next.budgetConfirmed = false;
      return next;
    });
    setErrors({});
  }

  function rowUpdate(path, index, factory, remove = false) {
    setForm((previous) => {
      const next = copy(previous);
      const rows = getPath(next, path);
      if (remove) rows.splice(index, 1);
      else rows.push(factory());
      return next;
    });
    setErrors({});
  }

  function changeVehicleCount(value) {
    setForm((previous) => {
      const next = copy(previous);
      next.vehicles.vehicleCount = value;
      if (/^\d+$/.test(value) && Number(value) <= 20) {
        next.vehicles.items = Array.from({ length: Number(value) }, (_, i) => next.vehicles.items[i] || newVehicle(next.filingType === 'joint'));
        refreshVehicles(next, 'vehicles.vehicleCount');
      }
      return next;
    });
    setErrors({});
  }

  function errorKey(path) {
    return path.replace(/^otherRealEstate\.properties\./, 'property.').replace(/^vehicles\.items\./, 'vehicle.').replace(/^taxes\.items\./, 'tax.');
  }
  const number = (path, label, helper, integer = false) => <NumberField key={path} path={path} label={label} helper={helper}
    value={getPath(form, path)} onChange={(v) => update(path, v)} error={errors[errorKey(path)]} integer={integer} />;
  const select = (path, label, options, helper) => <SelectField key={path} path={path} label={label} helper={helper} options={options}
    value={getPath(form, path) ?? ''} onChange={(v) => update(path, v)} error={errors[errorKey(path)]} />;
  const yn = (path, label, helper) => select(path, label, [['no', 'No'], ['yes', 'Yes']], helper);
  const date = (path, label, helper, min, max) => <DateField key={path} path={path} label={label} helper={helper} min={min} max={max}
    value={getPath(form, path) ?? ''} onChange={(v) => update(path, v)} />;
  const add = (path, factory, title) => <button type="button" className={styles.secondary} onClick={() => rowUpdate(path, -1, factory)}>{title}</button>;
  const remove = (path, index, title) => <button type="button" className={styles.secondary} onClick={() => rowUpdate(path, index, null, true)}>{title}</button>;

  function assetFields(path, valueField, valueLabel) {
    return <>
      {number(`${path}.${valueField}`, valueLabel)}
      {number(`${path}.ownershipPercent`, 'Percentage of net equity that belongs to the bankruptcy estate', 'Use 100% if all equity is attributable to the estate; joint ownership and community property may require attorney review.')}
      {number(`${path}.otherLiens`, 'Other liens against this property (if any)', 'Do not include loan balances already entered below.')}
      {number(`${path}.exemptAmount`, 'Estimated equity protected by bankruptcy exemptions', 'Enter the dollar amount protected, after liens and ownership share. Enter 0 if none. Do not reuse an exemption across multiple assets.')}
    </>;
  }

  const exemptionHelp = form.state === 'Arizona'
    ? <p className={styles.hint}>Arizona exemption references: <a href="https://www.azleg.gov/ars/33/01101.htm" target="_blank" rel="noreferrer">homestead (A.R.S. § 33-1101)</a> and <a href="https://www.azleg.gov/ars/33/01125.htm" target="_blank" rel="noreferrer">vehicle (A.R.S. § 33-1125)</a>. See our <a href="/arizona-bankruptcy-exemptions">Arizona bankruptcy exemptions guide</a>. Amounts adjust annually; federal limits, ownership and domicile can affect the amount you can claim.</p>
    : <p className={styles.hint}>Exemptions depend on applicable state or federal law, domicile and ownership. Verify the protected amount for your filing date.</p>;

  function arrearsFields(path, multiple, chooseCure = true) {
    const row = getPath(form, path);
    return <>
      {chooseCure && yn(`${path}.cureArrearsThroughPlan`, 'Will you cure the arrears through the plan?')}
      {(!chooseCure || yes(row.cureArrearsThroughPlan)) && <>
        {number(`${path}.arrearsAmount`, 'Total past-due amount to cure', multiple ? 'Enter the actual combined arrears, including applicable charges.' : 'Use your lender’s arrears figure if known. Otherwise leave blank and enter the months behind.')}
        {!multiple && !row.arrearsAmount && number(`${path}.monthsBehind`, 'Months behind', 'The calculator multiplies this by the ongoing loan payment as an approximation.', true)}
      </>}
    </>;
  }

  function renderStep() {
    const h = form.primaryResidence;
    const azDefault = form.state === 'Arizona' && yes(h.ownsHome) && yes(h.behind) && yes(h.keepHome) && yes(h.hasMortgage);
    const requiredConduit = azDefault && !yes(h.courtApprovedDirect);
    switch (step) {
      case 0: return <>
        <div className={styles.pair}>
          {select('state', 'What state do you live in?', [['', 'Select your state'], ...MEDIAN_STATES])}
          {date('filingDate', 'Expected bankruptcy filing date', 'This date determines which income and exemption rules we use.', SUPPORTED_FROM)}
        </div>
        {select('filingType', 'Will your spouse be filing bankruptcy with you?', [['individual', 'No, I am filing on my own'], ['joint', 'Yes, we are filing together']])}
        {number('householdSize', 'How many people are in your household?', 'Include yourself, your spouse if they live with you (even if they are not filing), and your dependents.', true)}
      </>;
      case 1: return <>
        {number('currentMonthlyIncome', 'Average gross monthly income (before taxes and deductions)', <>
          Use the average of all qualifying income for the six full months before filing. {getIncomeLookbackPeriod(form.filingDate.slice(0, 7)) && <>({getIncomeLookbackPeriod(form.filingDate.slice(0, 7))}). </>}
          {form.filingType === 'joint' ? 'Combine both spouses’ income.' : 'Include your spouse’s income if applicable, even if they are not filing.'} Exclude Social Security benefits. See <a href="https://www.uscourts.gov/forms-rules/forms/chapter-13-statement-your-current-monthly-income-and-calculation-commitment-period-0" target="_blank" rel="noreferrer">other income exclusions</a> (Form 122C-1).
        </>)}
        {number('netMonthlyIncome', 'Current monthly take-home income (after deductions)', form.filingType === 'joint'
          ? 'Combine what you and your spouse currently receive each month after taxes and payroll deductions. Include other regular income available for household expenses.'
          : 'Enter your current income after taxes and payroll deductions, including your spouse’s income and other regular income available to the household.')}
        {term.commitmentMonths && <div className={styles.term} aria-live="polite">Estimated plan length based on your income and household size<strong>{term.commitmentMonths} months <span>({term.commitmentMonths / 12} years)</span></strong></div>}
      </>;
      case 2: return <>
        {yn('primaryResidence.ownsHome', 'Do you own a primary residence?')}
        {yes(h.ownsHome) && <>
          {number('primaryResidence.homeValue', 'What is the current value of your home?', 'Enter the full market value, even if you own only part of it.')}
          {number('primaryResidence.ownershipPercent', 'What percentage of the equity is included in your case?', 'Enter 100 for all of it or 50 for half. Include both spouses’ shares if filing together. Check how community property affects your share.')}
          {number('primaryResidence.otherLiens', 'Other liens against the home (if any)', 'Leave out any mortgages you enter below.')}
          {yn('primaryResidence.keepHome', 'Do you intend to keep the home?')}
          {yn('primaryResidence.hasMortgage', 'Do you have a mortgage or home loan?')}
          {yes(h.hasMortgage) && <>
            {select('primaryResidence.mortgageCount', 'How many mortgages are on the home?', ['1', '2'])}
            {number('primaryResidence.mortgage1Owed', 'Total balance owed on mortgage 1 (including arrears)')}
            {h.mortgageCount === '2' && number('primaryResidence.mortgage2Owed', 'Total balance owed on mortgage 2 (including arrears)')}
            {yes(h.keepHome) && <>
              {number('primaryResidence.monthlyMortgagePayment', 'Total regular monthly mortgage payments (including escrow)')}
              {yn('primaryResidence.behind', 'Are you behind on any mortgage payments?')}
              {azDefault && yn('primaryResidence.courtApprovedDirect', 'Has the bankruptcy court authorized you to pay the defaulted mortgage directly?', 'Arizona Local Bankruptcy Rule 2084-4 generally requires ongoing defaulted principal-residence mortgage payments through the trustee unless the court authorizes direct payment.')}
              {requiredConduit ? <div className={styles.callout}>The calculator includes ongoing payments on the defaulted mortgage in the plan with a 10% conduit fee reserve, as well as the cure amount.</div>
                : !azDefault && yn('primaryResidence.payThroughPlan', 'Will ongoing mortgage payments be paid through the trustee?', 'If you are unsure, ask about your district’s conduit payment rules.')}
              {yes(h.behind) && <>
                {requiredConduit && h.mortgageCount === '2' && number('primaryResidence.defaultedMonthlyPayment', 'Combined regular payment on the mortgage(s) in default', 'Enter only the delinquent loan payments; other mortgage payments remain direct.')}
                {arrearsFields('primaryResidence', h.mortgageCount === '2', !requiredConduit)}
              </>}
            </>}
          </>}
          <HomesteadFields form={form} select={select} number={number} />
        </>}
      </>;
      case 3: return <>
        {yn('otherRealEstate.hasOtherRealEstate', 'Do you own other real estate?')}
        {yes(form.otherRealEstate.hasOtherRealEstate) && <>
          {exemptionHelp}
          {form.otherRealEstate.properties.map((p, i) => {
            const path = `otherRealEstate.properties.${i}`;
            return <div key={i} className={styles.panel}>
              <h4>Property {i + 1}</h4>
              {assetFields(path, 'value', 'Property value')}
              {yn(`${path}.keepProperty`, 'Do you intend to keep this property?')}
              {yn(`${path}.hasLoan`, 'Is there a mortgage or loan?')}
              {yes(p.hasLoan) && <>
                {select(`${path}.loanCount`, 'Number of loans', ['1', '2'])}
                {number(`${path}.loan1Owed`, 'Total balance owed on loan 1 (including arrears)')}
                {p.loanCount === '2' && number(`${path}.loan2Owed`, 'Total balance owed on loan 2 (including arrears)')}
                {yes(p.keepProperty) && <>
                  {number(`${path}.monthlyPayment`, 'Combined ongoing monthly loan payments')}
                  {yn(`${path}.payThroughPlan`, 'Will ongoing loan payments be paid through the trustee?')}
                  {yn(`${path}.behind`, 'Are you behind on the payments?')}
                  {yes(p.behind) && arrearsFields(path, p.loanCount === '2')}
                </>}
              </>}
              {remove('otherRealEstate.properties', i, 'Remove property')}
            </div>;
          })}
          {add('otherRealEstate.properties', newProperty, '+ Add property')}
        </>}
      </>;
      case 4: return <>
        <NumberField label="How many vehicles do you own, including paid-off vehicles?" integer value={form.vehicles.vehicleCount}
          helper="Include owned cars and trucks. Leave out leases." onChange={changeVehicleCount} error={errors['vehicles.vehicleCount']} />
        {form.vehicles.items.map((v, i) => {
          const path = `vehicles.items.${i}`;
          return <div key={i} className={styles.panel}>
            <h4>Vehicle {i + 1}</h4>
            {number(`${path}.value`, 'Current vehicle value', 'Enter the value of the whole vehicle before subtracting any loans.')}
            {form.filingType === 'joint' ? <>
              <div className={styles.pair}>
                {number(`${path}.ownershipPercent`, 'Your ownership share')}
                {number(`${path}.spouseOwnershipPercent`, 'Your spouse’s ownership share')}
              </div>
              <p className={styles.hint}>For equal shares, enter 50 each. For one owner, enter 100 and 0. Confirm any community property rights.</p>
            </> : number(`${path}.ownershipPercent`, 'Your ownership share',
              'Use 100 if the whole vehicle belongs to you. Check community property rights if you are married.')}
            {number(`${path}.otherLiens`, 'Other liens on this vehicle (if any)', 'Leave out the vehicle loan you enter below.')}
            {yn(`${path}.hasLoan`, 'Is there an outstanding vehicle loan?')}
            {yn(`${path}.keep`, 'Do you intend to keep this vehicle?')}
            {yes(v.hasLoan) && <>
              {number(`${path}.owed`, 'Total loan balance (including past-due amounts)')}
              {yes(v.keep) ? <>
                {yn(`${path}.payThroughPlan`, 'Will the vehicle loan balance be paid through your plan?')}
                {yes(v.payThroughPlan) ? <>
                  {select(`${path}.purchaseMoneyPersonalUse`, 'Was this a purchase-money loan for a vehicle acquired for your personal use?', [['unknown', 'Not sure'], ['yes', 'Yes'], ['no', 'No']], 'The 910-day restriction generally applies to qualifying purchase-money loans. When eligibility is uncertain, the estimate uses the full loan balance.')}
                  {v.purchaseMoneyPersonalUse === 'yes' && date(`${path}.debtDate`, 'Date the loan debt was incurred', 'Leave blank if unknown; the full balance will be used.', undefined, form.filingDate)}
                  {v.purchaseMoneyPersonalUse === 'no' && yn(`${path}.cramdownConfirmed`, 'Has an attorney confirmed the balance can be reduced to the vehicle value?')}
                  {number(`${path}.planInterestRate`, 'Estimated annual interest rate to be paid through the plan (%)', 'This may differ from your contract rate. Enter the proposed plan rate; 0 only if that treatment is appropriate.')}
                  <p className={styles.hint}>The total loan balance already includes arrears, so they are not added a second time. The estimate assumes level amortization over the plan term.</p>
                </> : <>
                  {number(`${path}.monthlyPayment`, 'Ongoing monthly vehicle payment made directly to the lender')}
                  {yn(`${path}.behind`, 'Are you behind on payments?')}
                  {yes(v.behind) && arrearsFields(path, false)}
                </>}
              </> : number(`${path}.surrenderDeficiency`, 'Estimated unsecured deficiency after surrender (if known)', 'This is added to unsecured debt. If unknown, leave blank and confirm the claim after sale.')}
            </>}
          </div>;
        })}
        {form.vehicles.items.length > 0 && <VehicleExemptionFields form={form} select={select} number={number} />}
      </>;
      case 5: return <>
        {yn('taxes.owesTaxes', 'Do you owe taxes?')}
        {yes(form.taxes.owesTaxes) && <>
          <p className={styles.hint}>Tax priority and discharge are different questions. Recent income-tax claims, some payroll taxes, secured tax liens and older taxes may have different treatment. Confirm the classification with your attorney; choose Not sure if you do not know. The estimator reserves uncertain taxes at their full balance.</p>
          {form.taxes.items.map((t, i) => {
            const path = `taxes.items.${i}`;
            return <div key={i} className={styles.panel}>
              <h4>Tax debt {i + 1}</h4>
              {number(`${path}.amount`, 'Estimated allowed tax claim balance')}
              {select(`${path}.taxType`, 'What type of tax is it?', TAX_TYPE_OPTIONS)}
              {select(`${path}.treatment`, 'Tax treatment (if known)', [['unknown', 'Not sure'], ['priority', 'Priority unsecured tax'], ['secured', 'Secured tax claim'], ['nonpriority', 'Nonpriority unsecured tax'], ['nonpriority_nondischargeable', 'Nonpriority unsecured tax that may survive discharge']], 'Use the classification you have confirmed. Secured tax interest may need to be added.')}
              {remove('taxes.items', i, 'Remove tax debt')}
            </div>;
          })}
          {add('taxes.items', newTax, '+ Add tax debt')}
          <p className={styles.hint}>See <a href="https://uscode.house.gov/us/usc/t11/s507/" target="_blank" rel="noreferrer">11 U.S.C. § 507(a)(8)</a> and <a href="https://uscode.house.gov/us/usc/t11/s1328/" target="_blank" rel="noreferrer">11 U.S.C. § 1328</a>.</p>
        </>}
        {yn('domesticSupport.owesSupportArrears', 'Do you owe past-due child support or spousal support?')}
        {yes(form.domesticSupport.owesSupportArrears) && number('domesticSupport.arrearageAmount', 'Past-due support amount')}
        {yn('taxes.hasOtherPriorityDebts', 'Do you have any other priority debts?')}
        {yes(form.taxes.hasOtherPriorityDebts) && number('taxes.otherPriorityDebtAmount', 'Total amount of other priority debts')}
        {number('taxes.unsecuredNonpriorityDebtAmount', 'Other general unsecured debt (credit cards, personal loans, medical bills, etc.)', 'Exclude taxes, support, and vehicle deficiencies entered above. Include any other known unsecured deficiencies from surrendered collateral. Enter 0 if none.')}
      </>;
      case 6: return <>
        <div className={styles.callout}>Nonexempt equity is the value of property not protected after liens and bankruptcy exemptions. Do not count homes or vehicles already entered in this calculator a second time.</div>
        {yn('otherAssets.hasNonExemptAssets', 'Do you have other nonexempt assets?')}
        {yes(form.otherAssets.hasNonExemptAssets) && number('otherAssets.nonExemptAssetValue', 'Total nonexempt value of other assets')}
        {number('otherAssets.liquidationCosts', 'Estimated Chapter 7 liquidation costs (optional)', 'If known, enter anticipated sale costs and Chapter 7 administrative expenses. Leave blank to assume zero; priority debts entered earlier are accounted for separately. Do not deduct the same costs twice.')}
        {exemptionHelp}
      </>;
      case 7: return <>
        {number('attorneyAndTrustee.totalAttorneyFees', 'Estimated total attorney fees for the Chapter 13 case', 'Default example is $4,500. Change this to your local estimate.')}
        {number('attorneyAndTrustee.paidBeforeFiling', 'Attorney fees already paid before filing')}
        {number('attorneyAndTrustee.trusteePercent', 'Estimated Chapter 13 trustee percentage fee',
          <>Trustee rates vary and can change. Enter 0–10%.{requiredConduit && ' The Arizona defaulted-home conduit reserve uses 10% separately.'}</>)}
      </>;
      case 8: {
        const real = getRealEstateTreatment(form);
        return <>
          <div className={styles.callout}>Estimate your current monthly living expenses. Mortgage and direct vehicle payments you entered earlier are added automatically when applicable. Do not enter those payments again, and do not include obligations already being paid through the plan.
            {real.directMortgageMonthly > 0 && <p style={{ margin: '6px 0 0' }}>Direct mortgage payments already entered: {currency(real.directMortgageMonthly)} per month.</p>}
          </div>
          {SCHEDULE_J_FIELDS.map(([key, label]) => number(`budget.${key}`, label))}
          <label className={styles.check}><input type="checkbox" checked={form.budgetConfirmed} onChange={(e) => update('budgetConfirmed', e.target.checked)} /> I entered my monthly budget and understand blank expense fields are treated as zero.</label>
          {number('budget.projectedUnsecuredMonthly', 'Projected monthly distribution required for general unsecured creditors (if known)', 'Enter an attorney-calculated projected disposable-income amount for general unsecured claims, if available. Leave blank if unknown. This is not necessarily your Schedule J cash surplus or the full trustee payment.')}
        </>;
      }
      case 9: return estimate ? <>
        <Results estimate={estimate} data={form} resultRef={resultRef} />
        <div className={styles.printActions}>
          <button className={styles.secondary} type="button" onClick={printResults}>Print Results</button>
          <button className={styles.primary} type="button" onClick={printResults}>Generate PDF / Print</button>
        </div>
      </> : <p role="alert">An estimate cannot be generated until the required information is complete. Go back and check your entries.</p>;
      default: return null;
    }
  }

  function printResults() {
    if (!resultRef.current) return;
    const popup = window.open('', '_blank', 'width=900,height=700');
    if (!popup) { window.print(); return; }
    popup.opener = null;
    popup.document.write('<!doctype html><html><head><title>Yontz Law Chapter 13 Calculator Results</title><style>body{font:13px/1.45 Arial,sans-serif;color:#24384a}h1{font-size:20px}h2,h3,h4,strong{break-after:avoid}dt{font-weight:600}dl>div,li{break-inside:avoid}dl>div{padding:5px 0;border-bottom:1px solid #ddd}dd{margin:0}a{color:inherit}small{color:#456}p,li,dl{font-size:12px}body>div>div:first-child>strong{font-size:24px}</style></head><body><h1>Yontz Law, PLLC. | Chapter 13 Plan Payment Calculator</h1>');
    // Copy the very same rendered results, so the print/PDF cannot drift from
    // the screen calculation or use stale labels. No form data is transmitted.
    popup.document.write(resultRef.current.outerHTML);
    popup.document.write('</body></html>');
    popup.document.close();
    popup.focus();
    popup.print();
  }

  function startOver() {
    const initial = createInitialChapter13Form(localDate());
    setForm(initial);
    onStateChange?.(initial.state);
    setErrors({});
    setStep(0);
  }

  function continueStep() {
    const stepErrors = validateChapter13Step(step, form);
    if (Object.keys(stepErrors).length) { setErrors(stepErrors); return; }
    if (step === STEP_TITLES.length - 2) {
      for (let i = 0; i < STEP_TITLES.length - 1; i += 1) {
        const invalid = validateChapter13Step(i, form);
        if (Object.keys(invalid).length) { setStep(i); setErrors(invalid); return; }
      }
    }
    setErrors({});
    setStep((previous) => previous + 1);
  }

  return (
    <section className={styles.calculator} aria-label="Chapter 13 Plan Payment Calculator">
      <CalculatorHeader />
      <div className={styles.layout} ref={layoutRef}>
        <StepProgress step={step} goBackTo={(index) => { setErrors({}); setStep(index); }} />
        <div className={styles.main}>
          <div className={styles.body}>
            <h3 tabIndex={-1} ref={headingRef}>{STEP_HEADINGS[step]}</h3>
            {step === 1 && <p className={styles.intro}>Your income helps us estimate your plan length and monthly payment.</p>}
            {renderStep()}
            {Object.keys(errors).length > 0 && <div role="alert" className={styles.alert}>
              <strong>Please check your answers:</strong>
              <ul>{[...new Set(Object.values(errors))].map((error) => <li key={error}>{error}</li>)}</ul>
            </div>}
          </div>
          <div className={styles.navigation}>
            {step > 0 && <button type="button" onClick={() => { setErrors({}); setStep((previous) => previous - 1); }} className={styles.back}>Back</button>}
            {step < STEP_TITLES.length - 1
              ? <button type="button" onClick={continueStep} className={styles.next}>Continue</button>
              : <button type="button" onClick={startOver} className={styles.secondary}>Start over</button>}
          </div>
        </div>
      </div>
      <div className={styles.footer}>
        <span>Educational estimate only. Not legal advice. This calculator is available nationwide. Yontz Law provides legal services in Arizona.</span>
        {standards && <span>Median income data: <a href={standards.source} target="_blank" rel="noreferrer">{standards.period.medianEffective}</a></span>}
      </div>
    </section>
  );
}
