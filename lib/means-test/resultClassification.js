export const PRESUMPTION_THRESHOLDS = {
  effectiveDate: 'April 1, 2025',
  // Judicial Conference adjustment: 90 FR 8941-8942 (effective April 1, 2025).
  // https://www.govinfo.gov/link/fr/90/8941
  lowerBound60Month: 10275,
  upperBound60Month: 17150,
};

export function classifyMedianResult({ annualizedCurrentMonthlyIncome, stateMedianIncome }) {
  if (!Number.isFinite(stateMedianIncome) || stateMedianIncome <= 0 ||
      !Number.isFinite(annualizedCurrentMonthlyIncome) || annualizedCurrentMonthlyIncome < 0) {
    return 'insufficient_data';
  }

  return annualizedCurrentMonthlyIncome <= stateMedianIncome ? 'under_median' : 'above_median';
}

export function classifyMeansTestResult({
  sixtyMonthDisposableIncome,
  thresholds = PRESUMPTION_THRESHOLDS,
}) {
  if (!Number.isFinite(sixtyMonthDisposableIncome) ||
      !Number.isFinite(thresholds.lowerBound60Month) ||
      !Number.isFinite(thresholds.upperBound60Month) ||
      thresholds.lowerBound60Month < 0 || thresholds.upperBound60Month <= thresholds.lowerBound60Month) {
    return 'insufficient_data';
  }

  if (sixtyMonthDisposableIncome < thresholds.lowerBound60Month) {
    return 'no_presumption';
  }

  // Preserve >=, including the existing presumption result at exactly $17,150.
  // Section 707(b)(2)(A)(i) uses "not less than"; Form 122A-2 (04/25), line 40,
  // routes equality differently. This boundary remains documented for attorney review.
  if (sixtyMonthDisposableIncome >= thresholds.upperBound60Month) {
    return 'presumption';
  }

  // The consumer estimator does not collect unsecured debt. The middle band
  // depends on 25% of that balance (Form 122A-2, lines 41–42), so no pass/fail
  // conclusion can be drawn here. Never substitute a zero or guessed balance.
  return 'review_needed';
}
