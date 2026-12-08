import React from 'react';
import NumericInput from './NumericInput';

function FieldError({ message }) {
  if (!message) return null;
  return <p style={{ color: '#b13737', margin: '4px 0 0 0', fontSize: 13 }}>{message}</p>;
}

function CarLoanSection({ carKey, label, values, errors, onChange }) {
  return (
    <div style={{ marginTop: 12, borderTop: '1px solid #e1e9f2', paddingTop: 10 }}>
      <h4 style={{ margin: '0 0 8px 0', color: '#1b3a55' }}>{label}</h4>

      <label htmlFor={`${carKey}Status`} style={{ fontWeight: 700, color: '#1b3a55' }}>Loan, lease, or paid off?</label>
      <select
        id={`${carKey}Status`}
        value={values[`${carKey}Status`]}
        onChange={(event) => onChange(`${carKey}Status`, event.target.value)}
        style={{ width: '100%', padding: '11px 10px', borderRadius: 8, border: '1px solid #c0cedd', marginTop: 6 }}
      >
        <option value="paidOff">Paid off (no loan or lease payment)</option>
        <option value="loan">Vehicle loan</option>
        <option value="lease">Lease</option>
      </select>

      {values[`${carKey}Status`] === 'loan' && <>
      <label htmlFor={`${carKey}Owed`} style={{ fontWeight: 700, color: '#1b3a55', display: 'block', marginTop: 10 }}>Amount still owed on this vehicle</label>
      <NumericInput id={`${carKey}Owed`} type="text" inputMode="decimal" value={values[`${carKey}Owed`]} onChange={(value) => onChange(`${carKey}Owed`, value)} style={{ width: '100%', padding: '11px 10px', borderRadius: 8, border: '1px solid #c0cedd', marginTop: 6 }} />
      <FieldError message={errors[`${carKey}Owed`]} />
      <p style={{ fontSize: 13 }}>Balance is kept for your review. The estimate uses your payment and remaining term; ask your attorney about balloon payments, arrears, or multiple liens.</p>
      </>}

      {values[`${carKey}Status`] !== 'paidOff' && <>
      <label htmlFor={`${carKey}MonthlyPayment`} style={{ fontWeight: 700, color: '#1b3a55', display: 'block', marginTop: 10 }}>Monthly payment</label>
      <NumericInput id={`${carKey}MonthlyPayment`} type="text" inputMode="decimal" value={values[`${carKey}MonthlyPayment`]} onChange={(value) => onChange(`${carKey}MonthlyPayment`, value)} style={{ width: '100%', padding: '11px 10px', borderRadius: 8, border: '1px solid #c0cedd', marginTop: 6 }} />
      <FieldError message={errors[`${carKey}MonthlyPayment`]} />
      </>}

      {values[`${carKey}Status`] === 'loan' && <>
      <label htmlFor={`${carKey}MonthsRemaining`} style={{ fontWeight: 700, color: '#1b3a55', display: 'block', marginTop: 10 }}>Months remaining to pay (calculation caps at 60)</label>
      <NumericInput id={`${carKey}MonthsRemaining`} type="text" inputMode="numeric" value={values[`${carKey}MonthsRemaining`]} onChange={(value) => onChange(`${carKey}MonthsRemaining`, value)} style={{ width: '100%', padding: '11px 10px', borderRadius: 8, border: '1px solid #c0cedd', marginTop: 6 }} />
      <FieldError message={errors[`${carKey}MonthsRemaining`]} />
      </>}
      <p style={{ fontSize: 13 }}>Paid-off vehicles receive an operating allowance only. A lease receives the ownership/lease standard with no separate lease-payment deduction. Loan payments are averaged over 60 months and offset separately for each vehicle.</p>
    </div>
  );
}

export default function StepDebtDeductions({ values, errors, onChange, filingType, vehicleOwnershipAllowance, residenceOwnership, allowedVehicleCount, standards, county, onCountyChange }) {
  const inputStyle = {
    width: '100%',
    padding: '11px 10px',
    borderRadius: 8,
    border: '1px solid #c0cedd',
    marginTop: 6,
    color: '#132a3f',
  };

  const maxByFilingType = filingType === 'joint' ? 2 : 1;

  return (
    <section>
      <h3 style={{ marginTop: 0, color: '#163a59' }}>Step 3: Debt Deductions</h3>

      <label htmlFor="means-county" style={{ fontWeight: 700 }}>Select County</label>
      <select id="means-county" value={county} style={inputStyle} onChange={(event) => onCountyChange(event.target.value)}>
        <option value="">Choose…</option>
        {standards?.counties.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
      <FieldError message={errors.county} />
      {standards && !standards.housingAvailable && <p role="alert">This state’s housing table is unavailable for the selected filing date. No full expense estimate can be calculated. <a href="https://www.justice.gov/ust/means-testing">Open the official USTP tables</a>.</p>}
      {residenceOwnership === 'owner' ? <>
      <label htmlFor="mortgagePayment" style={{ fontWeight: 700, color: '#1b3a55' }}>Average secured mortgage payment</label>
      <NumericInput id="mortgagePayment" type="text" inputMode="decimal" value={values.mortgagePayment} style={inputStyle} onChange={(value) => onChange('mortgagePayment', value)} />
      <FieldError message={errors.mortgagePayment} />
      <p style={{ fontSize: 13 }}>Add payments contractually due on all loans secured by your home during the 60 months after filing, then divide by 60 (Form 122A-2, line 9b). Enter 0 for a paid-off home. This amount is subtracted from the mortgage/rent standard and added once as secured debt.</p>
      </> : <p>The county mortgage/rent standard is used for rent. Do not enter rent as a secured mortgage payment.</p>}

      <label htmlFor="vehicleCountClaimed" style={{ fontWeight: 700, color: '#1b3a55', display: 'block', marginTop: 12 }}>
        Number of vehicles for ownership/operating expense
      </label>
      <p style={{ margin: '4px 0 0 0', color: '#4b6277', fontSize: 13 }}>
        This estimator counts up to {maxByFilingType} vehicle(s) for your filing type, including standard allowances and loan payments. This estimating assumption may differ from how a court treats an additional vehicle. Ask your attorney about local practice before relying on this estimate.
      </p>
      <select id="vehicleCountClaimed" value={Math.min(Number(values.vehicleCountClaimed), maxByFilingType)} style={inputStyle} onChange={(event) => onChange('vehicleCountClaimed', event.target.value)}>
        {Array.from({ length: maxByFilingType + 1 }, (_, count) => (
          <option key={count} value={count}>{count}</option>
        ))}
      </select>
      <FieldError message={errors.vehicleCountClaimed} />
      <p style={{ margin: '6px 0 0 0', color: '#314e64', fontSize: 13 }}>
        Net vehicle ownership/lease allowance (before separately adding secured loan payments): <strong>${Number.isFinite(vehicleOwnershipAllowance) ? vehicleOwnershipAllowance.toLocaleString() : '—'}</strong>
      </p>

      {allowedVehicleCount >= 1 && <CarLoanSection carKey="car1" label="Vehicle 1" values={values} errors={errors} onChange={onChange} />}
      {allowedVehicleCount >= 2 && <CarLoanSection carKey="car2" label="Vehicle 2" values={values} errors={errors} onChange={onChange} />}

    </section>
  );
}
