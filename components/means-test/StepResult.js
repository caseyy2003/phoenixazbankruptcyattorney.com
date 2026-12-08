import React from 'react';
import AllowanceSummary from './AllowanceSummary';
import { getPlanningEstimateMessage } from '../../lib/means-test/tablePeriods';

function ResultMessage({ outcome }) {
  const map = {
    no_presumption: {
      title: 'Likely No Presumption of Abuse',
      color: '#1b7f3a',
      text: 'Based on these entries, the means test does not indicate a presumption of abuse. A full legal review is still important.',
    },
    presumption: {
      title: 'Presumption of Abuse May Apply',
      color: '#b13737',
      text: 'Based on the expenses included here, your estimate is in the higher range. Additional deductions or exceptions could change it. This does not mean you cannot file Chapter 7.',
    },
    review_needed: {
      title: 'No Presumption of Abuse Detected',
      color: '#805000',
      text: 'Your estimate falls in a range where the result depends on debts this calculator does not ask about. A bankruptcy attorney can review those details.',
    },
    insufficient_data: {
      title: 'Check Your Entries',
      color: '#955f00',
      text: 'Check your income and expense entries before calculating an estimate.',
    },
  };

  const item = map[outcome] || map.insufficient_data;

  return (
    <>
      <p style={{ margin: '0 0 6px 0', fontSize: 20, fontWeight: 800, color: item.color }}>{item.title}</p>
      <p style={{ margin: 0, color: '#3a5268' }}>{item.text}</p>
    </>
  );
}

export default function StepResult({ summary, pathwayResult, screeningSummary, onPrint, printView = false }) {
  const money = (value) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value || 0);

  return (
    <div id={printView ? 'means-test-print-summary' : 'means-test-result-summary'} style={{ color: '#243f55', overflowWrap: 'anywhere' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <h3 style={{ color: '#163a59', margin: 0 }}>{printView ? 'Chapter 7 Means Test Results' : 'Step 6: Final Means Test Result'}</h3>
        {!printView && <button
          type="button"
          onClick={() => onPrint && onPrint()}
          style={{ border: '1px solid #1f5c8f', borderRadius: 8, background: '#fff', color: '#1f5c8f', fontWeight: 700, padding: '8px 12px', cursor: 'pointer' }}
        >
          Print / Save PDF
        </button>}
      </div>

      {screeningSummary && (
        <p style={{ marginTop: 0, color: '#3a5268', fontSize: 14 }}>
          Filing state: <strong>{screeningSummary.state}</strong> · Filing type: <strong>{screeningSummary.filingType}</strong> · Household size used: <strong>{screeningSummary.householdSize}</strong>
        </p>
      )}

      {screeningSummary?.standards && <p>Filing date: {screeningSummary.filingDate}. {pathwayResult === 'above_median' && <>Expense-person count: {screeningSummary.expensePeople}; age 65 or older: {screeningSummary.age65OrOlder}. </>}Median income effective {screeningSummary.standards.period.medianEffective}; expense standards effective {screeningSummary.standards.period.expenseEffective}.</p>}
      {screeningSummary?.standards?.period.provisional && <p data-testid="means-test-table-notice">{getPlanningEstimateMessage(screeningSummary.standards.period)}</p>}
      {pathwayResult === 'not_consumer_debt' ? (
        <p>You indicated debts are not primarily consumer debts, so this means-test workflow may not apply in the same way.</p>
      ) : pathwayResult === 'under_median' ? (
        <>
          <p>Based on annualized income compared to your state median, this estimate indicates under-median status at the gateway step.</p>
          <p>Annualized CMI: <strong>{money(summary.annualizedCurrentMonthlyIncome)}</strong> · State median: <strong>{money(summary.stateMedianIncome)}</strong></p>
        </>
      ) : (
        <>
          <ResultMessage outcome={summary.finalOutcome} />
          <p data-testid="means-test-omitted-deductions">This estimate leaves out deductions for certain unpaid taxes or support and bankruptcy administration costs. Those deductions could lower your result. An attorney can check what applies.</p>
          <AllowanceSummary estimate={summary} standards={screeningSummary?.standards} />
          <p>Vehicle estimating assumption: up to {screeningSummary?.filingType === 'joint' ? 'two vehicles for joint filers' : 'one vehicle for an individual filer'}, including standard allowances and loan payments. Confirm local treatment of any additional vehicle with your attorney.</p>
          <ul style={{ color: '#334e68' }}>
            <li>Combined monthly income: <strong>{money(summary.combinedMonthlyIncome)}</strong></li>
            <li>Total monthly deductions: <strong>{money(summary.totalDeductions)}</strong></li>
            <li>Monthly disposable income: <strong>{money(summary.monthlyDisposableIncome)}</strong></li>
            <li>Projected 60-month disposable income: <strong>{money(summary.sixtyMonthDisposableIncome)}</strong></li>
          </ul>
        </>
      )}

      <p style={{ color: '#6a5125', fontSize: 13, marginBottom: 0 }}>
        Educational estimate only, not legal advice or a decision about whether you qualify for Chapter 7. Household and spouse rules, special circumstances, and your entries need attorney review.
      </p>
    </div>
  );
}
