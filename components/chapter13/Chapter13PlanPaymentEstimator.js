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

const STEP_TITLES = CHAPTER13_INTAKE_SCHEMA.map((s) => s.title);
const fieldStyle = { width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 8, border: '1px solid #d3dde8' };
const labelStyle = { fontWeight: 600, color: '#1d3c56', marginBottom: 4 };
const hintStyle = { marginTop: 4, fontSize: 13, color: '#4c6073' };
const panelStyle = { border: '1px solid #d9e4ef', borderRadius: 10, padding: 12, marginBottom: 12 };
const calloutStyle = { background: '#f4f9ff', border: '1px solid #d9e8f8', borderRadius: 10, padding: 12, marginBottom: 12, color: '#304f68' };
const secondaryButton = { border: '1px solid #bfd3e7', background: '#fff', color: '#1e466a', borderRadius: 8, padding: '10px 14px', fontWeight: 600 };
const primaryButton = { border: 'none', background: '#1f5c8f', color: '#fff', borderRadius: 8, padding: '10px 14px', fontWeight: 600 };
const inlineLink = { color: '#0656d3', textDecoration: 'underline' };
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

function NumberField({ label, value, onChange, helper, error, integer = false }) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <div style={labelStyle}>{label}</div>
      <input value={displayNumber(value)} onChange={(e) => onChange(e.target.value.replace(/,/g, '').trim())}
        type="text" inputMode={integer ? 'numeric' : 'decimal'} style={{ ...fieldStyle, ...(error ? { borderColor: '#b42318' } : {}) }}
        aria-invalid={!!error} />
      {helper && <div style={hintStyle}>{helper}</div>}
      {error && <div style={{ ...hintStyle, color: '#9b2017' }}>{error}</div>}
    </label>
  );
}

function SelectField({ label, value, onChange, options, helper }) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <div style={labelStyle}>{label}</div>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={fieldStyle}>
        {options.map((option) => {
          const [key, name] = Array.isArray(option) ? option : [option, option];
          return <option key={key} value={key}>{name}</option>;
        })}
      </select>
      {helper && <div style={hintStyle}>{helper}</div>}
    </label>
  );
}

function DateField({ label, value, onChange, min, max, helper }) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <div style={labelStyle}>{label}</div>
      <input type="date" value={value} onChange={(e) => onChange(e.target.value)} min={min} max={max} style={fieldStyle} />
      {helper && <div style={hintStyle}>{helper}</div>}
    </label>
  );
}

function StepProgress({ step }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontWeight: 700, color: '#1d3c56', marginBottom: 6 }}>Step {step + 1} of {STEP_TITLES.length}: {STEP_TITLES[step]}</div>
      <progress aria-label="Calculator progress" value={step + 1} max={STEP_TITLES.length} style={{ width: '100%', height: 10, accentColor: '#2c5f90' }} />
    </div>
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
    <div ref={resultRef} style={{ marginTop: 16, borderTop: '2px solid #d8e5f3', paddingTop: 14 }}>
      <h3 style={{ marginTop: 0, color: '#11385d' }}>Educational estimate results</h3>
      <p><strong>Estimated trustee payment:</strong> {currency(totals.requiredFeasiblePayment)} per month
        {isAffordable && totals.probableUserPayment > totals.requiredFeasiblePayment ? ` to ${currency(totals.probableUserPayment)} under the entered budget` : ''}.</p>
      <p style={calloutStyle}><strong>Budget feasibility:</strong> {feasibility.message}</p>
      <dl style={{ margin: 0 }}>
        {rows.map(([label, value]) => <div key={label} style={{ borderBottom: '1px solid #e1e8ef', padding: '7px 0' }}><dt style={{ fontWeight: 600 }}>{label}</dt><dd style={{ margin: 0 }}>{value}</dd></div>)}
      </dl>
      <h4 style={{ color: '#11385d' }}>Major payment drivers over the plan term</h4>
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
      <h4 style={{ color: '#11385d' }}>General unsecured debt estimate</h4>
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
      <div style={{ background: '#fff8e8', border: '1px solid #f2dc9d', borderRadius: 8, padding: 10, color: '#5f4a14' }}>
        <strong>Important assumptions:</strong>
        <ul style={{ margin: '8px 0 0', paddingLeft: '1.2rem' }}>
          {uncertaintyFlags.map((note) => <li key={note}>{note}</li>)}
          {planTerm.medianProvisional && <li>Future filing-date estimate using median tables verified on {planTerm.medianVerifiedAsOf}. Confirm the table effective on your actual filing date.</li>}
        </ul>
      </div>
      <p style={{ fontSize: 13 }}>
        References: <a style={inlineLink} href={planTerm.source} target="_blank" rel="noreferrer">U.S. Trustee median income</a>
        {' · '}<a style={inlineLink} href="https://uscode.house.gov/us/usc/t11/s1325/" target="_blank" rel="noreferrer">11 U.S.C. § 1325</a>
        {' · '}<a style={inlineLink} href="https://uscode.house.gov/us/usc/t11/s1322/" target="_blank" rel="noreferrer">11 U.S.C. § 1322</a>
        {' · '}<a style={inlineLink} href="https://uscode.house.gov/us/usc/t28/s586/" target="_blank" rel="noreferrer">28 U.S.C. § 586</a>
        {data.state === 'Arizona' && <>{' · '}<a style={inlineLink} href="https://www.azb.uscourts.gov/rule-2084-4" target="_blank" rel="noreferrer">Arizona LBR 2084-4</a></>}
      </p>
      <p style={{ ...calloutStyle, background: '#f8f8f8' }}>This calculator provides an educational estimate only. It is not legal advice. Actual plan payments depend on your full financial picture, local court practice, trustee requirements, claims filed and other case-specific factors.</p>
    </div>
  );
}

export default function Chapter13PlanPaymentEstimator() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(() => createInitialChapter13Form());
  const [errors, setErrors] = useState({});
  const resultRef = useRef(null);
  useEffect(() => {
    setForm((previous) => previous.filingDate ? previous : { ...previous, filingDate: localDate() });
  }, []);
  const standards = useMemo(() => getMedianForState(form.state, form.filingDate || MEDIAN_VERIFIED_AS_OF), [form.state, form.filingDate]);
  const term = useMemo(() => determinePlanTerm(form), [form.state, form.filingDate, form.householdSize, form.currentMonthlyIncome]);
  const estimate = useMemo(() => step === STEP_TITLES.length - 1 && Object.keys(validateChapter13Form(form)).length === 0
    ? calculateChapter13Estimate(form) : null, [form, step]);

  function update(path, value) {
    setForm((previous) => {
      if (path === 'filingType' || path === 'householdSize') return updateFilingHousehold(previous, path, value);
      const next = copy(previous);
      const parts = path.split('.');
      let obj = next;
      for (let i = 0; i < parts.length - 1; i += 1) obj = obj[parts[i]];
      obj[parts[parts.length - 1]] = value;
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
        next.vehicles.items = Array.from({ length: Number(value) }, (_, i) => next.vehicles.items[i] || newVehicle());
      }
      return next;
    });
    setErrors({});
  }

  function errorKey(path) {
    return path.replace(/^otherRealEstate\.properties\./, 'property.').replace(/^vehicles\.items\./, 'vehicle.').replace(/^taxes\.items\./, 'tax.');
  }
  const number = (path, label, helper, integer = false) => <NumberField key={path} label={label} helper={helper}
    value={getPath(form, path)} onChange={(v) => update(path, v)} error={errors[errorKey(path)]} integer={integer} />;
  const select = (path, label, options, helper) => <SelectField key={path} label={label} helper={helper} options={options}
    value={getPath(form, path)} onChange={(v) => update(path, v)} />;
  const yn = (path, label, helper) => select(path, label, [['no', 'No'], ['yes', 'Yes']], helper);
  const date = (path, label, helper, min, max) => <DateField key={path} label={label} helper={helper} min={min} max={max}
    value={getPath(form, path)} onChange={(v) => update(path, v)} />;
  const add = (path, factory, title) => <button type="button" style={secondaryButton} onClick={() => rowUpdate(path, -1, factory)}>{title}</button>;
  const remove = (path, index, title) => <button type="button" style={secondaryButton} onClick={() => rowUpdate(path, index, null, true)}>{title}</button>;

  function assetFields(path, valueField, valueLabel) {
    return <>
      {number(`${path}.${valueField}`, valueLabel)}
      {number(`${path}.ownershipPercent`, 'Percentage of net equity that belongs to the bankruptcy estate', 'Use 100% if all equity is attributable to the estate; joint ownership and community property may require attorney review.')}
      {number(`${path}.otherLiens`, 'Other liens against this property (if any)', 'Do not include loan balances already entered below.')}
      {number(`${path}.exemptAmount`, 'Estimated equity protected by bankruptcy exemptions', 'Enter the dollar amount protected, after liens and ownership share. Enter 0 if none. Do not reuse an exemption across multiple assets.')}
    </>;
  }

  const exemptionHelp = form.state === 'Arizona'
    ? <p style={hintStyle}>Arizona exemption references: <a style={inlineLink} href="https://www.azleg.gov/ars/33/01101.htm" target="_blank" rel="noreferrer">homestead (A.R.S. § 33-1101)</a> and <a style={inlineLink} href="https://www.azleg.gov/ars/33/01125.htm" target="_blank" rel="noreferrer">vehicle (A.R.S. § 33-1125)</a>. See our <a style={inlineLink} href="/arizona-bankruptcy-exemptions">Arizona bankruptcy exemptions guide</a>. Amounts adjust annually; federal limits, ownership and domicile can affect the amount you can claim.</p>
    : <p style={hintStyle}>Exemptions depend on applicable state or federal law, domicile and ownership. Verify the protected amount for your filing date.</p>;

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
    const azDefault = form.state === 'Arizona' && yes(h.behind) && yes(h.keepHome) && yes(h.hasMortgage);
    const requiredConduit = azDefault && !yes(h.courtApprovedDirect);
    switch (step) {
      case 0: return <>
        {select('state', 'What state do you live in?', MEDIAN_STATES)}
        {date('filingDate', 'Expected bankruptcy filing date', 'The calculator uses the median income table effective on this date.', SUPPORTED_FROM)}
        {select('filingType', 'Will your spouse be filing bankruptcy with you?', [['individual', 'No, I am filing on my own'], ['joint', 'Yes, we are filing together']])}
        {number('householdSize', 'How many people are in your household?', 'Include yourself, your spouse if they live with you (even if they are not filing), and your dependents.', true)}
      </>;
      case 1: return <>
        {number('currentMonthlyIncome', 'Average gross monthly income (before taxes and deductions)', <>
          Use the average of all qualifying income for the six full months before filing. {getIncomeLookbackPeriod(form.filingDate.slice(0, 7)) && <>({getIncomeLookbackPeriod(form.filingDate.slice(0, 7))}). </>}
          {form.filingType === 'joint' ? 'Combine both spouses’ income.' : 'Include your spouse’s income if applicable, even if they are not filing.'} Exclude Social Security benefits. See <a style={inlineLink} href="https://www.uscourts.gov/forms-rules/forms/chapter-13-statement-your-current-monthly-income-and-calculation-commitment-period-0" target="_blank" rel="noreferrer">other income exclusions</a> (Form 122C-1).
        </>)}
        {number('netMonthlyIncome', 'Current monthly take-home income (after deductions)', form.filingType === 'joint'
          ? 'Combine what you and your spouse currently receive each month after taxes and payroll deductions. Include other regular income available for household expenses.'
          : 'Enter your current income after taxes and payroll deductions, including your spouse’s income and other regular income available to the household.')}
        {term.commitmentMonths && <div style={calloutStyle}>Estimated plan length based on your income and household size: <strong>{term.commitmentMonths} months ({term.commitmentMonths / 12} years)</strong>.</div>}
      </>;
      case 2: return <>
        {yn('primaryResidence.ownsHome', 'Do you own a primary residence?')}
        {yes(h.ownsHome) && <>
          {exemptionHelp}
          {assetFields('primaryResidence', 'homeValue', 'What is the current value of your home?')}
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
              {requiredConduit ? <div style={calloutStyle}>The calculator includes ongoing payments on the defaulted mortgage in the plan with a 10% conduit fee reserve, as well as the cure amount.</div>
                : !azDefault && yn('primaryResidence.payThroughPlan', 'Will ongoing mortgage payments be paid through the trustee?', 'If you are unsure, ask about your district’s conduit payment rules.')}
              {yes(h.behind) && <>
                {requiredConduit && h.mortgageCount === '2' && number('primaryResidence.defaultedMonthlyPayment', 'Combined regular payment on the mortgage(s) in default', 'Enter only the delinquent loan payments; other mortgage payments remain direct.')}
                {arrearsFields('primaryResidence', h.mortgageCount === '2', !requiredConduit)}
              </>}
            </>}
          </>}
        </>}
      </>;
      case 3: return <>
        {yn('otherRealEstate.hasOtherRealEstate', 'Do you own other real estate?')}
        {yes(form.otherRealEstate.hasOtherRealEstate) && <>
          {exemptionHelp}
          {form.otherRealEstate.properties.map((p, i) => {
            const path = `otherRealEstate.properties.${i}`;
            return <div key={i} style={panelStyle}>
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
          onChange={changeVehicleCount} error={errors['vehicles.vehicleCount']} />
        {form.vehicles.items.length > 0 && exemptionHelp}
        {form.vehicles.items.map((v, i) => {
          const path = `vehicles.items.${i}`;
          return <div key={i} style={panelStyle}>
            <h4>Vehicle {i + 1}</h4>
            {assetFields(path, 'value', 'Current vehicle value')}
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
                  <p style={hintStyle}>The total loan balance already includes arrears, so they are not added a second time. The estimate assumes level amortization over the plan term.</p>
                </> : <>
                  {number(`${path}.monthlyPayment`, 'Ongoing monthly vehicle payment made directly to the lender')}
                  {yn(`${path}.behind`, 'Are you behind on payments?')}
                  {yes(v.behind) && arrearsFields(path, false)}
                </>}
              </> : number(`${path}.surrenderDeficiency`, 'Estimated unsecured deficiency after surrender (if known)', 'This is added to unsecured debt. If unknown, leave blank and confirm the claim after sale.')}
            </>}
          </div>;
        })}
      </>;
      case 5: return <>
        {yn('taxes.owesTaxes', 'Do you owe taxes?')}
        {yes(form.taxes.owesTaxes) && <>
          <p style={hintStyle}>Tax priority and discharge are different questions. Recent income-tax claims, some payroll taxes, secured tax liens and older taxes may have different treatment. Confirm the classification with your attorney; choose Not sure if you do not know. The estimator reserves uncertain taxes at their full balance.</p>
          {form.taxes.items.map((t, i) => {
            const path = `taxes.items.${i}`;
            return <div key={i} style={panelStyle}>
              <h4>Tax debt {i + 1}</h4>
              {number(`${path}.amount`, 'Estimated allowed tax claim balance')}
              {select(`${path}.taxType`, 'What type of tax is it?', TAX_TYPE_OPTIONS)}
              {select(`${path}.treatment`, 'Tax treatment (if known)', [['unknown', 'Not sure'], ['priority', 'Priority unsecured tax'], ['secured', 'Secured tax claim'], ['nonpriority', 'Nonpriority unsecured tax'], ['nonpriority_nondischargeable', 'Nonpriority unsecured tax that may survive discharge']], 'Use the classification you have confirmed. Secured tax interest may need to be added.')}
              {remove('taxes.items', i, 'Remove tax debt')}
            </div>;
          })}
          {add('taxes.items', newTax, '+ Add tax debt')}
          <p style={hintStyle}>See <a style={inlineLink} href="https://uscode.house.gov/us/usc/t11/s507/" target="_blank" rel="noreferrer">11 U.S.C. § 507(a)(8)</a> and <a style={inlineLink} href="https://uscode.house.gov/us/usc/t11/s1328/" target="_blank" rel="noreferrer">11 U.S.C. § 1328</a>.</p>
        </>}
        {yn('domesticSupport.owesSupportArrears', 'Do you owe past-due child support or spousal support?')}
        {yes(form.domesticSupport.owesSupportArrears) && number('domesticSupport.arrearageAmount', 'Past-due support amount')}
        {yn('taxes.hasOtherPriorityDebts', 'Do you have any other priority debts?')}
        {yes(form.taxes.hasOtherPriorityDebts) && number('taxes.otherPriorityDebtAmount', 'Total amount of other priority debts')}
        {number('taxes.unsecuredNonpriorityDebtAmount', 'Other general unsecured debt (credit cards, personal loans, medical bills, etc.)', 'Exclude taxes, support, and vehicle deficiencies entered above. Include any other known unsecured deficiencies from surrendered collateral. Enter 0 if none.')}
      </>;
      case 6: return <>
        <div style={calloutStyle}>Nonexempt equity is the value of property not protected after liens and bankruptcy exemptions. Do not count homes or vehicles already entered in this calculator a second time.</div>
        {yn('otherAssets.hasNonExemptAssets', 'Do you have other nonexempt assets?')}
        {yes(form.otherAssets.hasNonExemptAssets) && number('otherAssets.nonExemptAssetValue', 'Total nonexempt value of other assets')}
        {number('otherAssets.liquidationCosts', 'Estimated Chapter 7 liquidation costs (optional)', 'If known, enter anticipated sale costs and Chapter 7 administrative expenses. Leave blank to assume zero; priority debts entered earlier are accounted for separately. Do not deduct the same costs twice.')}
        {exemptionHelp}
      </>;
      case 7: return <>
        {number('attorneyAndTrustee.totalAttorneyFees', 'Estimated total attorney fees for the Chapter 13 case', 'Default example is $4,500. Change this to your local estimate.')}
        {number('attorneyAndTrustee.paidBeforeFiling', 'Attorney fees already paid before filing')}
        {number('attorneyAndTrustee.trusteePercent', 'Estimated Chapter 13 trustee percentage fee', 'Trustee rates vary and can change. Enter 0–10%. The Arizona defaulted-home conduit reserve uses 10% separately.')}
      </>;
      case 8: {
        const real = getRealEstateTreatment(form);
        return <>
          <div style={calloutStyle}>Estimate your current monthly living expenses. Mortgage and direct vehicle payments you entered earlier are added automatically when applicable. Do not enter those payments again, and do not include obligations already being paid through the plan.
            {real.directMortgageMonthly > 0 && <p style={{ margin: '6px 0 0' }}>Direct mortgage payments already entered: {currency(real.directMortgageMonthly)} per month.</p>}
          </div>
          {SCHEDULE_J_FIELDS.map(([key, label]) => number(`budget.${key}`, label))}
          <label style={{ display: 'block', margin: '12px 0', color: '#1d3c56' }}><input type="checkbox" checked={form.budgetConfirmed} onChange={(e) => update('budgetConfirmed', e.target.checked)} /> I entered my monthly budget and understand blank expense fields are treated as zero.</label>
          {number('budget.projectedUnsecuredMonthly', 'Projected monthly distribution required for general unsecured creditors (if known)', 'Enter an attorney-calculated projected disposable-income amount for general unsecured claims, if available. Leave blank if unknown. This is not necessarily your Schedule J cash surplus or the full trustee payment.')}
        </>;
      }
      case 9: return estimate ? <>
        <Results estimate={estimate} data={form} resultRef={resultRef} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          <button style={secondaryButton} type="button" onClick={printResults}>Print Results</button>
          <button style={primaryButton} type="button" onClick={printResults}>Generate PDF / Print</button>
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
    popup.document.write('<!doctype html><html><head><title>Yontz Law Chapter 13 Calculator Results</title><style>body{font-family:Arial,sans-serif;padding:24px;line-height:1.45;color:#24384a}h1{font-size:22px}h2,h3,h4{break-after:avoid}dt,dd{break-inside:avoid}</style></head><body><h1>Yontz Law, PLLC. | Chapter 13 Plan Payment Calculator</h1>');
    // Copy the very same rendered results, so the print/PDF cannot drift from
    // the screen calculation or use stale labels. No form data is transmitted.
    popup.document.write(resultRef.current.outerHTML);
    popup.document.write('</body></html>');
    popup.document.close();
    popup.focus();
    popup.print();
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
    <section style={{ maxWidth: 880, margin: '2rem auto', border: '2px solid #2c5f90', borderRadius: 14, padding: 22, boxShadow: '0 14px 34px rgba(15, 40, 70, 0.18)', background: '#fff' }}>
      <h2 style={{ margin: '0 0 8px', color: '#11385d' }}>Chapter 13 Plan Payment Calculator | Yontz Law, PLLC.</h2>
      <p style={{ marginTop: 0, color: '#304b62' }}>Please enter your information below and press continue.</p>
      {standards && <p style={{ marginTop: 0, color: '#304b62', fontSize: 13 }}>Median-income reference date: <a href={standards.source} target="_blank" rel="noreferrer" style={inlineLink}>{standards.period.medianEffective}</a>.</p>}
      <StepProgress step={step} />
      {renderStep()}
      {Object.keys(errors).length > 0 && <div role="alert" style={{ ...calloutStyle, borderColor: '#e6adad', background: '#fff5f5', color: '#9b2017', marginTop: 12 }}>
        <strong>Please check your answers:</strong>
        <ul style={{ margin: '5px 0 0', paddingLeft: '1.2rem' }}>{[...new Set(Object.values(errors))].map((error) => <li key={error}>{error}</li>)}</ul>
      </div>}
      <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
        {step > 0 && <button type="button" onClick={() => { setErrors({}); setStep((previous) => previous - 1); }} style={secondaryButton}>Back</button>}
        {step < STEP_TITLES.length - 1
          ? <button type="button" onClick={continueStep} style={primaryButton}>Continue</button>
          : <button type="button" onClick={() => { setForm(createInitialChapter13Form(localDate())); setErrors({}); setStep(0); }} style={secondaryButton}>Start over</button>}
      </div>
      <div style={{ marginTop: 12, fontSize: 12, color: '#546a80' }}>The Chapter 13 plan payment calculator is for educational use only. It is not legal advice.</div>
    </section>
  );
}
