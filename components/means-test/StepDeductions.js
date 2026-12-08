import React from 'react';
import NumericInput from './NumericInput';

const EXPENSE_FIELDS = [
  ['taxesAndPayroll', 'Taxes and mandatory payroll deductions', 'Federal/state/local taxes and required payroll deductions.'],
  ['lifeInsurance', 'Life insurance', 'Reasonable term life insurance for household protection.'],
  ['courtOrderedPayments', 'Court-ordered payments', 'Support and other legally required court-ordered monthly payments.'],
  ['childCare', 'Child care', 'Work-related child care costs that are reasonably necessary.'],
  ['education', 'Education expenses (if applicable)', 'For education related to employment, or for a physically or mentally challenged child.'],
  ['healthDisability', 'Additional out-of-pocket health care above the standard', 'Enter only necessary, unreimbursed health costs above your standard allowance (Form 122A-2, line 22). Exclude insurance premiums, amounts paid by a health savings account, and costs already counted.'],
  ['telecommunication', 'Telecommunication expenses', 'Necessary telecommunication costs beyond basic service where justified.'],
  ['otherNecessaryExpenses', 'Other necessary expenses', 'Necessary, documented expenses not captured elsewhere.'],
];

function FieldError({ message }) {
  if (!message) return null;
  return <p style={{ color: '#b13737', margin: '4px 0 0 0', fontSize: 13 }}>{message}</p>;
}

export default function StepDeductions({ values, errors, onChange, allowanceSummary, expenseHousehold, onExpenseHouseholdChange, expenseHouseholdReady }) {
  const inputStyle = {
    width: '100%',
    padding: '11px 10px',
    borderRadius: 8,
    border: '1px solid #c0cedd',
    marginTop: 6,
    color: '#132a3f',
  };

  return (
    <section>
      <h3 style={{ marginTop: 0, color: '#163a59' }}>Step 4: Expenses</h3>
      <label htmlFor="means-expense-people" style={{ fontWeight: 700, color: '#1b3a55' }}>How many people should you count for expense allowances?</label>
      <p id="means-expense-people-help" style={{ margin: '4px 0 0', color: '#4b6277', fontSize: 13 }}>
        This may differ from the household size you entered earlier. Count yourself, your spouse if you’re filing together, and dependents you could claim on your federal tax return or otherwise support. If you’re filing alone, don’t assume your spouse is excluded. Confirm who counts if you’re unsure.{' '}
        <a style={{ color: '#0656d3', textDecoration: 'underline' }} href="https://www.uscourts.gov/sites/default/files/2025-04/b_122a-2_0425-form.pdf#page=2">Form 122A-2, line 5</a>
      </p>
      <select id="means-expense-people" aria-describedby="means-expense-people-help" value={expenseHousehold.expensePeople} style={inputStyle} onChange={(event) => onExpenseHouseholdChange('expensePeople', event.target.value)}>
        <option value="">Select number of people</option>
        {Array.from({ length: 16 }, (_, index) => index + 1)
          .filter((count) => expenseHousehold.filingType !== 'joint' || count > 1)
          .map((count) => <option key={count} value={count}>{count}</option>)}
      </select>
      <FieldError message={errors.expensePeople} />

      <label htmlFor="means-age-65" style={{ fontWeight: 700, color: '#1b3a55', display: 'block', marginTop: 12 }}>Of those people, how many will be age 65 or older when you file?</label>
      <select id="means-age-65" value={expenseHousehold.age65OrOlder} disabled={!expenseHousehold.expensePeople} style={inputStyle} onChange={(event) => onExpenseHouseholdChange('age65OrOlder', event.target.value)}>
        <option value="">Select number age 65 or older</option>
        {Array.from({ length: Number(expenseHousehold.expensePeople) + 1 }, (_, count) => <option key={count} value={count}>{count}</option>)}
      </select>
      <FieldError message={errors.age65OrOlder} />
      <p>Enter the monthly expenses that apply to you below. The calculator adds standard allowances automatically and shows them in your results. Don’t enter those allowances again.</p>
      {EXPENSE_FIELDS.map(([field, label, help]) => (
        <div key={field} style={{ marginTop: 10 }}>
          <label htmlFor={field} style={{ fontWeight: 700, color: '#1b3a55' }}>{label}</label>
          <p style={{ margin: '4px 0 0 0', color: '#4b6277', fontSize: 13 }}>
            {help}
            {field === 'healthDisability' && expenseHouseholdReady && Number.isFinite(allowanceSummary?.fields?.healthCare) && (
              <> Your monthly health care allowance is <strong>{allowanceSummary.fields.healthCare.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</strong>.</>
            )}
          </p>
          <NumericInput
            id={field}
            type="text"
            inputMode="decimal"
            value={values[field]}
            style={inputStyle}
            onChange={(value) => onChange(field, value)}
          />
          <FieldError message={errors[field]} />
        </div>
      ))}
    </section>
  );
}