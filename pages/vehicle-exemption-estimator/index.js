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
        <VehicleEstimator />
      </main>
    </PerfPageLayout>
  );
}
