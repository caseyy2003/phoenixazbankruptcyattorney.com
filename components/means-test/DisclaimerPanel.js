import React from 'react';

export default function DisclaimerPanel() {
  return (
    <div
      style={{
        background: '#f8fbff',
        border: '1px solid #d9e7f6',
        borderRadius: 10,
        padding: 14,
        marginBottom: 18,
      }}
    >
      <p style={{ margin: 0, color: '#2c4960', fontSize: 14 }}>
        Educational estimate only. This Chapter 7 means test calculator is not legal advice, does not
        create an attorney-client relationship, and cannot account for every legal nuance. Attorney
        review may still be necessary.
      </p>
      <p style={{ margin: '8px 0 0', color: '#2c4960', fontSize: 14 }}>
        Filing-date tables determine the income, county, transportation, and age-based health allowances.
        This estimate uses the people and deduction amounts you enter. It does not resolve household or
        non-filing spouse rules, a marital adjustment, special circumstances, or every uncommon deduction.
        Individual filers are limited to one vehicle in this estimator. Ask your attorney how local
        practice applies to additional vehicles.
        A result does not determine eligibility for chapter 7 or guarantee a discharge. Review your entries using{' '}
        <a href="https://www.justice.gov/ust/means-testing">USTP resources</a> and{' '}
        <a href="https://www.uscourts.gov/sites/default/files/2025-04/b_122a-2_0425-form.pdf">Official Form 122A-2</a>.
      </p>
    </div>
  );
}
