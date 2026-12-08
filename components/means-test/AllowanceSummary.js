import React from 'react';

const LABELS = {
  nationalLiving: 'Food, clothing, and other living items',
  healthCare: 'Out-of-pocket health care standard',
  housingOperating: 'Housing insurance and operating standard',
  housingMortgageRent: 'Mortgage/rent standard after secured mortgage offset',
  publicTransportation: 'Public transportation (zero vehicles)',
};
export default function AllowanceSummary({ estimate, standards }) {
  if (!estimate?.county || !standards) return null;
  const vehicleLoans = estimate.vehicles.reduce((sum, vehicle) => sum + vehicle.secured, 0);
  const operating = estimate.fields.transportOperating;
  const remainingOwnership = estimate.fields.vehicleOwnership;
  const vehicleTotal = operating + vehicleLoans + remainingOwnership;
  const securedHomePayments = Math.max(0, estimate.fields.securedDebtPayments - vehicleLoans);
  const money = (value) => Number.isFinite(value) ? value.toLocaleString('en-US', { style: 'currency', currency: 'USD' }) : 'Complete entries';
  return <section className="means-test-allowances" aria-label="Monthly standard allowances" style={{ background: '#f8fbff', color: '#243f55', border: '1px solid #d9e7f6', borderRadius: 8, padding: 12, margin: '12px 0', minWidth: 0, overflowWrap: 'anywhere' }}>
    <style jsx>{`
      .means-test-allowances h4, .means-test-allowances p,
      .means-test-allowances dt, .means-test-allowances dd { color: #243f55; }
      h4 { margin: 0 0 8px; font-size: 18px; font-weight: 700; line-height: 1.4; }
      p { margin: 8px 0; line-height: 1.5; }
      dl { margin: 12px 0; }
      .means-test-allowance-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px 16px; padding: 6px 0; border-bottom: 1px solid #d9e7f6; }
      dt { font-weight: 400; line-height: 1.4; }
      dd { margin: 0; font-weight: 700; line-height: 1.4; white-space: nowrap; }
      .means-test-allowances a { color: #174c78; text-decoration: underline; }
      @media screen and (max-width: 420px) {
        .means-test-allowance-row { grid-template-columns: minmax(0, 1fr); gap: 2px; }
      }
    `}</style>
    <h4>Monthly standard allowances</h4>
    <p>{estimate.county.name}; transportation area: {estimate.county.transportArea}.</p>
    {estimate.vehicles.length > 0 && (
      <section aria-label="Vehicle deductions">
        <h4>Total monthly vehicle deduction: {money(vehicleTotal)}</h4>
        <dl>
          <div className="means-test-allowance-row">
            <dt>Vehicle operating allowance</dt><dd data-allowance="transportOperating">{money(operating)}</dd>
          </div>
          <div className="means-test-allowance-row">
            <dt>Vehicle loan payments counted (60-month average)</dt><dd data-allowance="vehicleLoanPayments">{money(vehicleLoans)}</dd>
          </div>
          <div className="means-test-allowance-row">
            <dt>Remaining ownership or lease allowance</dt><dd data-allowance="vehicleOwnership">{money(remainingOwnership)}</dd>
          </div>
        </dl>
        <p>
          The IRS ownership or lease standard is <strong>{money(standards.vehicleOwnership)}</strong> per eligible vehicle.
          A loan payment reduces the ownership allowance, not the operating allowance. Even if the remaining
          ownership allowance is $0, the loan payment is still counted on its own line.
        </p>
        {estimate.vehicles.length > 1 && estimate.vehicles.map((vehicle, index) => (
          <p key={index}>
            <strong>Vehicle {index + 1}:</strong> {money(vehicle.secured)} loan payment counted;{' '}
            {money(vehicle.ownership)} remaining ownership or lease allowance.
          </p>
        ))}
      </section>
    )}
    <dl>
      {Object.entries(LABELS).map(([key, label]) => <div className="means-test-allowance-row" key={key}>
        <dt>{label}</dt><dd data-allowance={key}>{money(estimate.fields[key])}</dd>
      </div>)}
      <div className="means-test-allowance-row">
        <dt>Secured home loan payments</dt><dd data-allowance="securedHomePayments">{money(securedHomePayments)}</dd>
      </div>
    </dl>
    <p>Standards selected for {standards.filingDate}. <a href={`${standards.sourceBase}national_expense_standards.htm`}>Living standards</a>{' · '}
      <a href={`${standards.sourceBase}national_oop_healthcare.htm`}>Health standards</a>{' · '}
      <a href="https://www.justice.gov/ust/means-testing">Housing and transportation tables</a></p>
  </section>;
}
