import React from 'react';
import PerfPageLayout from '../../components/PerfPageLayout';
import VehicleEstimator from '../../components/exemptions/VehicleEstimator';
import css from '../../components/exemptions/VehicleEstimator.module.css';

export default function VehicleEstimatorPage() {
  return (
    <PerfPageLayout compact
      title="Vehicle Exemption Estimator | Yontz Law, PLLC"
      canonical="https://www.phoenixazbankruptcyattorney.com/vehicle-exemption-estimator"
      description="Estimate the equity in one or two cars and how much a bankruptcy exemption may protect. Check state rules and federal options where available.">
      <main className={css.page}>
        <header id="vehicle-guide" className={css.guide}>
          <h1>Vehicle Exemption Estimator</h1>
          <p>
            Your vehicle’s equity is its current value minus what you owe on it.
            Use this estimator to see how much of your share you may be able to protect
            in bankruptcy. You can check one or two cars or trucks you own.
          </p>
          <h2>How to use this estimator</h2>
          <ol>
            <li>Choose your state and expected filing date. Indicate whether your spouse will file with you.</li>
            <li>Enter each vehicle’s value, loan payoff and the percentage you own. Leave out leased vehicles.</li>
            <li>Answer any follow-up questions, then review how much equity may be protected or at risk.</li>
          </ol>
        </header>
        <VehicleEstimator />
      </main>
    </PerfPageLayout>
  );
}
