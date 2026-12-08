import React from 'react';
import { STATES } from '../../lib/means-test/stateMedianIncomeData';
import { getDateCoverageMessage, getPlanningEstimateMessage, SUPPORTED_FROM } from '../../lib/means-test/tablePeriods';

function FieldError({ message }) {
  if (!message) return null;
  return <p style={{ color: '#b13737', margin: '4px 0 0 0', fontSize: 13 }}>{message}</p>;
}

const PEOPLE_COUNTS = Array.from({ length: 16 }, (_, index) => index + 1);
const helperStyle = { margin: '4px 0 0 0', color: '#4b6277', fontSize: 13 };

export default function StepScreening({ values, errors, onChange, standards, tableStatus, onRetry }) {
  const inputStyle = {
    width: '100%',
    padding: '11px 10px',
    borderRadius: 8,
    border: '1px solid #c0cedd',
    marginTop: 6,
    color: '#132a3f',
    background: '#fff',
  };

  return (
    <section>
      <style jsx>{`
        .means-test-table-link,
        .means-test-table-link:visited { color: #0656d3; }
      `}</style>
      <h3 style={{ marginTop: 0, color: '#163a59' }}>Step 1: Initial Screening</h3>

      <label htmlFor="means-state" style={{ fontWeight: 700, color: '#1b3a55' }}>Filing state</label>
      <select id="means-state" value={values.state} style={inputStyle} onChange={(event) => onChange('state', event.target.value)}>
        {STATES.map((state) => (
          <option key={state} value={state}>{state}</option>
        ))}
      </select>
      <FieldError message={errors.state} />

      <label htmlFor="means-filing-type" style={{ fontWeight: 700, color: '#1b3a55', display: 'block', marginTop: 12 }}>Filing type</label>
      <select id="means-filing-type" value={values.filingType} style={inputStyle} onChange={(event) => onChange('filingType', event.target.value)}>
        <option value="individual">Filing alone</option>
        <option value="joint">Filing jointly</option>
      </select>
      <FieldError message={errors.filingType} />

      <label htmlFor="means-household-size" style={{ fontWeight: 700, color: '#1b3a55', display: 'block', marginTop: 12 }}>How many people are in your household?</label>
      <p style={helperStyle}>Include yourself, your spouse if you live together, and any children or other dependents who live with you. Count your spouse even if you’re the only one filing.</p>
      <select id="means-household-size" value={values.householdSize} style={inputStyle} onChange={(event) => onChange('householdSize', event.target.value)}>
        {PEOPLE_COUNTS.map((count) => <option key={count} value={count}>{count}</option>)}
      </select>
      <FieldError message={errors.householdSize} />

      <label htmlFor="means-residence" style={{ fontWeight: 700, color: '#1b3a55', display: 'block', marginTop: 12 }}>
        Do you own or rent your primary residence?
      </label>
      <select id="means-residence" value={values.residenceOwnership} style={inputStyle} onChange={(event) => onChange('residenceOwnership', event.target.value)}>
        <option value="owner">Own</option>
        <option value="renter">Rent</option>
      </select>
      <FieldError message={errors.residenceOwnership} />

      <label htmlFor="means-consumer-debt" style={{ fontWeight: 700, color: '#1b3a55', display: 'block', marginTop: 12 }}>
        Are your debts primarily consumer debts?
      </label>
      <p style={helperStyle}>Consumer debts are usually personal, family, or household debts.</p>
      <select id="means-consumer-debt" value={values.debtsPrimarilyConsumer} style={inputStyle} onChange={(event) => onChange('debtsPrimarilyConsumer', event.target.value)}>
        <option value="yes">Yes</option>
        <option value="no">No</option>
      </select>
      <FieldError message={errors.debtsPrimarilyConsumer} />

      <label htmlFor="means-filing-date" style={{ fontWeight: 700, color: '#1b3a55', display: 'block', marginTop: 12 }}>What date do you anticipate filing for bankruptcy?</label>
      <input id="means-filing-date" type="date" min={SUPPORTED_FROM} value={values.filingDate} style={inputStyle} onChange={(event) => onChange('filingDate', event.target.value)} />
      <FieldError message={errors.filingDate || (values.filingDate && getDateCoverageMessage(values.filingDate))} />
      <p style={helperStyle}>If you haven’t filed yet, enter your best estimate.</p>
      <p style={helperStyle}><a className="means-test-table-link" href="https://www.justice.gov/ust/means-testing">Official USTP filing-date tables</a></p>
      {tableStatus === 'loading' && <p role="status">Loading filing-date tables…</p>}
      {tableStatus === 'error' && <p role="alert">Tables could not be loaded. <button type="button" onClick={onRetry}>Retry tables</button></p>}
      {standards && <p role="status">Tables loaded for {standards.state}: median income effective {standards.period.medianEffective}; expenses effective {standards.period.expenseEffective}.</p>}
      {standards?.period.provisional && <p data-testid="means-test-table-notice" role="status">{getPlanningEstimateMessage(standards.period)}</p>}
      {standards && !standards.housingAvailable && <p role="alert">The income comparison is available, but this estimator has no verified housing table for {standards.state} for this filing date. It cannot complete an above-median expense estimate. Use the USTP tables with your attorney.</p>}
    </section>
  );
}
