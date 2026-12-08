import React, { useEffect, useMemo, useRef, useState } from 'react';
import DisclaimerPanel from './DisclaimerPanel';
import ProgressSteps from './ProgressSteps';
import StepScreening from './StepScreening';
import StepIncome from './StepIncome';
import StepDebtDeductions from './StepDebtDeductions';
import StepDeductions from './StepDeductions';
import StepAdditionalExpenses from './StepAdditionalExpenses';
import StepResult from './StepResult';
import ResultsPrintPortal from './ResultsPrintPortal';
import { calculateCurrentMonthlyIncome } from '../../lib/means-test/calculations';
import { calculateExpenseEstimate } from '../../lib/means-test/expenseEstimate';
import { getDatedMedianIncome } from '../../lib/means-test/irsStandardsData';
import { getTablePeriod, getDateCoverageMessage } from '../../lib/means-test/tablePeriods';
import {
  validateScreeningStep,
  validateExpenseHousehold,
  validateIncomeStep,
  validateDeductionsStep,
} from '../../lib/means-test/validation';
import {
  classifyMedianResult,
  classifyMeansTestResult,
} from '../../lib/means-test/resultClassification';
import { getIncomeLookbackPeriod } from '../../lib/means-test/dateHelpers';

const STEPS = ['Screening', 'Income', 'Debt Deductions', 'Expenses', 'Additional Expenses', 'Result'];

const initialScreening = {
  state: 'Arizona',
  filingType: 'individual',
  householdSize: '1',
  expensePeople: '',
  age65OrOlder: '',
  county: '',
  residenceOwnership: 'owner',
  debtsPrimarilyConsumer: 'yes',
  filingDate: '',
};

const initialIncome = {
  debtorAverageIncome: '',
  spouseAverageIncome: '',
  householdContribution: '',
};

function buildInitialDeductions() {
  return {
    mortgagePayment: '',
    vehicleCountClaimed: '1',
    car1Status: 'paidOff',
    car1Owed: '',
    car1MonthlyPayment: '',
    car1MonthsRemaining: '',
    car2Status: 'paidOff',
    car2Owed: '',
    car2MonthlyPayment: '',
    car2MonthsRemaining: '',
    taxesAndPayroll: '',
    lifeInsurance: '',
    courtOrderedPayments: '',
    childCare: '',
    education: '',
    healthDisability: '',
    telecommunication: '',
    otherNecessaryExpenses: '',
    healthInsurance: '',
    disabilityInsurance: '',
    healthSavings: '',
    elderCareSupport: '',
    dependentEducationUnder18: '',
    additionalFoodClothing: '',
    charitableContributions: '',
    familyViolenceProtection: '',
    excessHomeEnergy: '',
  };
}

export default function Chapter7MeansTestCalculator() {
  const [step, setStep] = useState(0);
  const [screening, setScreening] = useState(initialScreening);
  const [income, setIncome] = useState(initialIncome);
  const [deductions, setDeductions] = useState(buildInitialDeductions());
  const [errors, setErrors] = useState({});
  const [pathwayResult, setPathwayResult] = useState(null);
  const [incomeCheck, setIncomeCheck] = useState({ status: 'idle', medianPath: null });
  const calculatorTopRef = useRef(null);
  const hasNavigatedRef = useRef(false);

  const [tableState, setTableState] = useState({ status: 'idle', data: null });
  const [tableRetry, setTableRetry] = useState(0);
  const standards = tableState.data?.state === screening.state && tableState.data?.filingDate === screening.filingDate
    ? tableState.data : null;
  const householdSize = Number(screening.householdSize);
  const stateMedianIncome = getDatedMedianIncome(householdSize, standards);
  const incomeSummary = useMemo(() => calculateCurrentMonthlyIncome(income), [income]);
  const incomePeriodLabel = getIncomeLookbackPeriod(screening.filingDate);
  const deductionSummary = useMemo(() => calculateExpenseEstimate({
    screening, deductions, standards, combinedMonthlyIncome: incomeSummary.combinedMonthlyIncome,
  }), [screening, deductions, standards, incomeSummary.combinedMonthlyIncome]);

  useEffect(() => {
    if (!getTablePeriod(screening.filingDate)) {
      setTableState({ status: 'idle', data: null });
      return;
    }
    const controller = new AbortController();
    setTableState({ status: 'loading', data: null });
    const query = new URLSearchParams({ state: screening.state, filingDate: screening.filingDate });
    fetch(`/api/means-test/standards?${query}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Tables unavailable');
        return response.json();
      })
      .then((data) => { if (!controller.signal.aborted) setTableState({ status: 'ready', data }); })
      .catch(() => { if (!controller.signal.aborted) setTableState({ status: 'error', data: null }); });
    return () => controller.abort();
  }, [screening.state, screening.filingDate, tableRetry]);

  const finalOutcome = useMemo(
    () =>
      classifyMeansTestResult({
        sixtyMonthDisposableIncome: deductionSummary.sixtyMonthDisposableIncome,
      }),
    [deductionSummary.sixtyMonthDisposableIncome]
  );

  useEffect(() => {
    if (!hasNavigatedRef.current) return;
    if (!calculatorTopRef.current) return;
    calculatorTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [step]);

  function setScreeningField(field, value) {
    const next = { ...screening, [field]: value };
    if (field === 'state' || field === 'filingDate') next.county = '';
    if (field === 'filingType' && value === 'joint') {
      next.householdSize = String(Math.max(2, Number(next.householdSize)));
      if (next.expensePeople) next.expensePeople = String(Math.max(2, Number(next.expensePeople)));
    }
    setScreening(next);
    setIncomeCheck({ status: 'idle', medianPath: null });
    setPathwayResult(null);
    setErrors({});
  }

  function setExpenseHouseholdField(field, value) {
    setScreening((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'expensePeople' && (!value || Number(next.age65OrOlder) > Number(value))) {
        next.age65OrOlder = '';
      }
      return next;
    });
    setErrors({});
  }

  function setIncomeField(field, value) {
    setIncome((prev) => ({ ...prev, [field]: value }));
    setIncomeCheck({ status: 'idle', medianPath: null });
    setPathwayResult(null);
    setErrors({});
  }

  function setDeductionField(field, value) {
    setDeductions((prev) => ({ ...prev, [field]: value }));
    setPathwayResult(null);
  }

  function runIncomeCheck() {
    const stepErrors = { ...validateScreeningStep(screening), ...validateIncomeStep(income) };
    if (!standards) stepErrors.general = 'Wait for the filing-date tables to load, or return to Screening to check the date.';

    if (Object.keys(stepErrors).length) {
      setErrors(stepErrors);
      setIncomeCheck({ status: 'idle', medianPath: null });
      return;
    }

    // This calculation is local and synchronous. A delayed callback could restore
    // a stale result after an income, household, state or filing-month edit.
    const medianPath = classifyMedianResult({
      annualizedCurrentMonthlyIncome: incomeSummary.annualizedCurrentMonthlyIncome,
      stateMedianIncome,
    });
    if (medianPath === 'insufficient_data') {
      setErrors({ general: 'Check your income, state and household entries before calculating.' });
      setIncomeCheck({ status: 'idle', medianPath: null });
      return;
    }
    setErrors({});
    setIncomeCheck({ status: 'done', medianPath });
  }

  function goNext() {
    if (step === 0) {
      const stepErrors = validateScreeningStep(screening);
      if (!standards) stepErrors.general = getDateCoverageMessage(screening.filingDate) || 'Wait for the filing-date tables to load. If loading failed, retry.';
      if (Object.keys(stepErrors).length) {
        setErrors(stepErrors);
        return;
      }

      if (screening.debtsPrimarilyConsumer === 'no') {
        setPathwayResult('not_consumer_debt');
        hasNavigatedRef.current = true;
        setStep(5);
        setErrors({});
        return;
      }

      hasNavigatedRef.current = true;
      setStep(1);
      setErrors({});
      return;
    }

    if (step === 1) {
      if (incomeCheck.status !== 'done') {
        setErrors({ general: 'Please use the income check button so we can compare your income to your state median.' });
        return;
      }

      if (incomeCheck.medianPath === 'under_median') {
        setPathwayResult('under_median');
        hasNavigatedRef.current = true;
        setStep(5);
        return;
      }

      setPathwayResult('above_median');
      hasNavigatedRef.current = true;
      setStep(2);
      return;
    }

    if (step === 2) {
      const debtFields = {
        mortgagePayment: screening.residenceOwnership === 'owner' ? deductions.mortgagePayment : '',
      };
      const stepErrors = {};
      if (!deductionSummary.county) stepErrors.county = standards?.housingAvailable
        ? 'Select your county before continuing.'
        : 'Verified housing tables are unavailable for this state and filing date. Use the linked USTP tables with your attorney; this estimator cannot complete the expense result.';
      for (let i = 1; i <= deductionSummary.allowedVehicleCount; i++) {
        const status = deductions[`car${i}Status`];
        if (status === 'paidOff') continue;
        debtFields[`car${i}MonthlyPayment`] = deductions[`car${i}MonthlyPayment`];
        if (!(Number(deductions[`car${i}MonthlyPayment`].replaceAll(',', '')) > 0)) stepErrors[`car${i}MonthlyPayment`] = 'Enter a loan or lease payment greater than zero, or choose Paid off.';
        if (status === 'loan') {
          debtFields[`car${i}Owed`] = deductions[`car${i}Owed`];
          debtFields[`car${i}MonthsRemaining`] = deductions[`car${i}MonthsRemaining`];
          const months = Number(deductions[`car${i}MonthsRemaining`].replaceAll(',', ''));
          if (!Number.isInteger(months) || months < 1) stepErrors[`car${i}MonthsRemaining`] = 'Enter a positive whole number of months.';
        }
      }
      Object.assign(stepErrors, validateDeductionsStep(debtFields));
      if (Object.keys(stepErrors).length) {
        setErrors(stepErrors);
        return;
      }

      setErrors({});
      hasNavigatedRef.current = true;
      setStep(3);
      return;
    }

    if (step === 3) {
      const expenseFields = {
        taxesAndPayroll: deductions.taxesAndPayroll,
        lifeInsurance: deductions.lifeInsurance,
        courtOrderedPayments: deductions.courtOrderedPayments,
        childCare: deductions.childCare,
        education: deductions.education,
        healthDisability: deductions.healthDisability,
        telecommunication: deductions.telecommunication,
        otherNecessaryExpenses: deductions.otherNecessaryExpenses,
      };

      const stepErrors = { ...validateExpenseHousehold(screening), ...validateDeductionsStep(expenseFields) };
      if (Object.keys(stepErrors).length) {
        setErrors(stepErrors);
        return;
      }

      setErrors({});
      hasNavigatedRef.current = true;
      setStep(4);
      return;
    }

    if (step === 4) {
      const additionalFields = {
        healthInsurance: deductions.healthInsurance,
        disabilityInsurance: deductions.disabilityInsurance,
        healthSavings: deductions.healthSavings,
        elderCareSupport: deductions.elderCareSupport,
        dependentEducationUnder18: deductions.dependentEducationUnder18,
        additionalFoodClothing: deductions.additionalFoodClothing,
        charitableContributions: deductions.charitableContributions,
        familyViolenceProtection: deductions.familyViolenceProtection,
        excessHomeEnergy: deductions.excessHomeEnergy,
      };

      const stepErrors = validateDeductionsStep(additionalFields);
      if (Object.keys(stepErrors).length) {
        setErrors(stepErrors);
        return;
      }

      if (finalOutcome === 'insufficient_data') {
        setErrors({ general: 'Check your income and deduction amounts before viewing the result.' });
        return;
      }

      setPathwayResult('above_median');
      setStep(5);
      setErrors({});
    }
  }

  function goBack() {
    if (step === 5 && ['not_consumer_debt', 'under_median'].includes(pathwayResult)) {
      hasNavigatedRef.current = true;
      setStep(0);
      return;
    }

    hasNavigatedRef.current = true;
    setStep((prev) => Math.max(0, prev - 1));
  }

  const buttonStyle = {
    border: 'none',
    borderRadius: 8,
    padding: '12px 16px',
    fontWeight: 700,
    cursor: 'pointer',
  };

  return (
    <>
      <style jsx global>{`
        @media (max-width: 740px) {
          .means-test-calculator { padding: 12px !important; }

        }
      `}</style>

      <section
        ref={calculatorTopRef}
        className="means-test-calculator"
        style={{
          maxWidth: 860,
          margin: '2rem auto',
          border: '2px solid #2c5f90',
          borderRadius: 14,
          padding: 22,
          boxShadow: '0 14px 34px rgba(15, 40, 70, 0.18)',
          background: '#fff',
          color: '#243f55',
          overflowWrap: 'anywhere',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(90deg,#123d63 0%,#1f5c8f 100%)',
            borderRadius: 10,
            color: '#fff',
            padding: '14px 16px',
            marginBottom: 14,
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.45rem' }}>Chapter 7 Means Test Calculator | Yontz Law, PLLC.</h2>
        </div>

        <DisclaimerPanel />

        <ProgressSteps
          steps={STEPS}
          currentStep={step}
          canSelectStep={(targetStep) => {
            if (step !== 5 || targetStep === step) return true;
            if (pathwayResult === 'under_median') return targetStep <= 1;
            if (pathwayResult === 'not_consumer_debt') return targetStep === 0;
            return true;
          }}
          onStepSelect={(targetStep) => {
            hasNavigatedRef.current = true;
            setStep(targetStep);
            setErrors({});
          }}
        />

        <div
          style={{
            border: '1px solid #dce6f1',
            borderRadius: 10,
            padding: 16,
          }}
        >
          {errors.general && <p role="alert" style={{ color: '#b13737' }}>{errors.general}</p>}
          {step === 0 && (
            <StepScreening
              values={screening}
              errors={errors}
              onChange={setScreeningField}
              standards={standards}
              tableStatus={tableState.status}
              onRetry={() => setTableRetry((value) => value + 1)}
            />
          )}

          {step === 1 && (
            <>
              <StepIncome
                values={income}
                errors={errors}
                onChange={setIncomeField}
                onCalculate={runIncomeCheck}
                calculationState={incomeCheck}
                medianIncome={stateMedianIncome}
                annualizedIncome={incomeSummary.annualizedCurrentMonthlyIncome}
                incomePeriodLabel={incomePeriodLabel}
              />
            </>
          )}

          {step === 2 && (
            <StepDebtDeductions
              values={deductions}
              errors={errors}
              onChange={setDeductionField}
              filingType={screening.filingType}
              vehicleOwnershipAllowance={deductionSummary.fields.vehicleOwnership}
              residenceOwnership={screening.residenceOwnership}
              allowedVehicleCount={deductionSummary.allowedVehicleCount}
              standards={standards}
              county={screening.county}
              onCountyChange={(value) => setScreeningField('county', value)}
            />
          )}

          {step === 3 && (
            <StepDeductions
              allowanceSummary={deductionSummary}
              expenseHousehold={screening}
              onExpenseHouseholdChange={setExpenseHouseholdField}
              expenseHouseholdReady={Object.keys(validateExpenseHousehold(screening)).length === 0}
              values={deductions}
              errors={errors}
              onChange={setDeductionField}
            />
          )}

          {step === 4 && (
            <>
              <StepAdditionalExpenses
                values={deductions}
                errors={errors}
                onChange={setDeductionField}
              />
            </>
          )}

          {step === 5 && (
            <>
              <ResultsPrintPortal>
                <StepResult
                  pathwayResult={pathwayResult}
                  summary={{
                    ...incomeSummary,
                    ...deductionSummary,
                    finalOutcome,
                    stateMedianIncome,
                    annualizedCurrentMonthlyIncome: incomeSummary.annualizedCurrentMonthlyIncome,
                    householdSize,
                  }}
                  screeningSummary={{
                    state: screening.state,
                    filingType: screening.filingType,
                    householdSize,
                    expensePeople: screening.expensePeople,
                    age65OrOlder: screening.age65OrOlder,
                    filingDate: screening.filingDate,
                    county: deductionSummary.county?.name,
                    standards,
                  }}
                  onPrint={() => window.print()}
                />
              </ResultsPrintPortal>

              <details style={{ marginTop: 16, padding: 12, border: '1px solid #dce6f1', borderRadius: 8 }}>
                <summary style={{ cursor: 'pointer', fontWeight: 700, color: '#163a59' }}>
                  Could your military service exempt you from the means test?
                </summary>
                <p>
                  <strong>Disabled veterans:</strong> You may qualify if you meet the{' '}
                  <a href="https://uscode.house.gov/us/usc/t38/s3741/" style={{ color: '#0656d3', textDecoration: 'underline' }}>legal definition of a disabled veteran</a>{' '}
                  and you took on most of your debt while on active duty or performing a qualifying homeland defense activity.
                </p>
                <p>
                  <strong>National Guard members and reservists:</strong> A separate temporary exemption may apply if you were called to active duty after September 11, 2001, for at least 90 days, or performed qualifying homeland defense duty for at least 90 days. You may qualify if you file during that service or fewer than 540 days after it ends. The rule about when you took on most of your debt does not apply to this exemption.
                </p>
                <p>
                  This calculator does not determine whether you qualify for either exemption. If one may apply, review{' '}
                  <a href="https://www.uscourts.gov/forms-rules/forms/statement-exemption-presumption-abuse-under-ss707b2-0" style={{ color: '#0656d3', textDecoration: 'underline' }}>Official Form 122A-1Supp</a>{' '}
                  with your bankruptcy attorney before relying on the result.
                </p>
              </details>

            </>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 14,
            gap: 8,
          }}
        >
          <button
            type="button"
            onClick={goBack}
            style={{
              ...buttonStyle,
              background: '#e8eef5',
              color: '#243f55',
            }}
            disabled={step === 0}
          >
            Back
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={goNext}
              style={{
                ...buttonStyle,
                background: '#1f5c8f',
                color: '#fff',
              }}
            >
              {step === 4
                ? 'See Final Means Test Result'
                : step === 1 && incomeCheck.medianPath === 'under_median'
                  ? 'See Result'
                  : 'Continue'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                hasNavigatedRef.current = true;
                setStep(0);
                setPathwayResult(null);
                setIncomeCheck({ status: 'idle', medianPath: null });
              }}
              style={{
                ...buttonStyle,
                background: '#1f5c8f',
                color: '#fff',
              }}
            >
              Start Over
            </button>
          )}
        </div>

      </section>
    </>
  );
}
