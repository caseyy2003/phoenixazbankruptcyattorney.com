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
           Use the vehicle exemption estimator below to help determine whether or not your vehicle's equity would be covered by your local vehicle exemption. 
          </p>
          <h2>How to use the Vehicle Exemption Estimator</h2>
          <ol>
            <li>Choose your state and the date you anticipate filing for bankruptcy. Select whether your spouse will file with you.</li>
            <li>Enter each vehicle’s value, loan payoff and the percentage you own. Leave out leased vehicles.</li>
            <li>Answer any follow-up questions, then review how much equity may be protected or at risk.</li>
            <li>If you want, save and/or print your results for your records</li>
          </ol>
          
        </header>
        <VehicleEstimator />
        <div
  style={{
    maxWidth: "900px",
    margin: "24px auto 0",
    padding: "18px 22px",
    backgroundColor: "#f8fafc",
    border: "1px solid #dce5ee",
    borderRadius: "12px",
    color: "#526981",
    fontSize: "14px",
    lineHeight: "1.6",
  }}
>
  <strong>Disclaimer:</strong> The Vehicle Exemption Estimator is provided
  for educational and informational purposes only and is not intended to
  constitute legal advice. Bankruptcy exemption laws vary by state and
  are subject to change. Your individual circumstances may affect which
  exemptions are available to you and how much of your vehicle's equity
  you can protect. The results of this estimator do not guarantee that
  you will be able to keep your vehicle in bankruptcy. Consult a licensed
  bankruptcy attorney in your state before making any legal or financial
  decisions. Use of this tool does not create an attorney-client
  relationship.
</div>
      </main>
     
    </PerfPageLayout>
  );
}
