import { planVehicles } from './vehicles.mjs';
import { planHomestead } from './homestead.mjs';
import { getMedianForState, MEDIAN_STATES } from '../means-test/medianRepository';
import { vehicleDaysSinceDebt } from './calculations';

const validNumber = (value, min = 0, max = 1e12, integer = false) =>
  value !== '' && value !== null && value !== undefined
  && /^\d+(\.\d*)?$/.test(String(value))
  && Number.isFinite(Number(value)) && Number(value) >= min && Number(value) <= max
  && (!integer || Number.isInteger(Number(value)));

export function validateChapter13Step(step, form) {
  const errors = {};
  const requireNumber = (key, value, label, min = 0, max = 1e12, integer = false) => {
    if (!validNumber(value, min, max, integer)) errors[key] = `Enter a valid ${label}${max !== 1e12 ? ` (${min}–${max})` : ''}.`;
  };
  const optionalNumber = (key, value, label, min = 0, max = 1e12, integer = false) => {
    if (value !== '' && value !== undefined && value !== null) requireNumber(key, value, label, min, max, integer);
  };
  const requireChoice = (key, value, label, options = ['yes', 'no']) => {
    if (!options.includes(value)) errors[key] = `Select ${label}.`;
  };
  const asset = (key, row, valueField, liens) => {
    requireNumber(`${key}.${valueField}`, row[valueField], 'property value');
    requireNumber(`${key}.ownershipPercent`, row.ownershipPercent, 'ownership percentage', 0.01, 100);
    optionalNumber(`${key}.otherLiens`, row.otherLiens, 'additional lien balance');
    if (key === 'primaryResidence') return;
    const equity = (Number(row[valueField]) - liens - (Number(row.otherLiens) || 0)) * Number(row.ownershipPercent) / 100;
    if (equity > 0) requireNumber(`${key}.exemptAmount`, row.exemptAmount, 'protected equity (enter 0 if none)');
    else optionalNumber(`${key}.exemptAmount`, row.exemptAmount, 'protected equity');
  };
  const loanArrears = (key, row, force = false, multipleLoans = false) => {
    if (row.behind === 'yes' && (force || row.cureArrearsThroughPlan === 'yes')) {
      if (row.arrearsAmount === '' || row.arrearsAmount === undefined) {
        if (multipleLoans) errors[`${key}.arrearsAmount`] = 'Enter the total arrears across the applicable loans.';
        else requireNumber(`${key}.monthsBehind`, row.monthsBehind, 'months behind', 1, 600, true);
      } else requireNumber(`${key}.arrearsAmount`, row.arrearsAmount, 'arrears amount', 0.01);
    }
  };
  if (step === 0) {
    requireChoice('state', form.state, 'your state', MEDIAN_STATES);
    if (!errors.state && !getMedianForState(form.state, form.filingDate)) errors.filingDate = 'Enter a valid filing date on or after November 1, 2025.';
    requireChoice('filingType', form.filingType, 'whether your spouse will file with you', ['individual', 'joint']);
    requireNumber('householdSize', form.householdSize, 'household size', form.filingType === 'joint' ? 2 : 1, 100, true);
  } else if (step === 1) {
    requireNumber('currentMonthlyIncome', form.currentMonthlyIncome, 'average gross monthly income (enter 0 if none)');
    requireNumber('netMonthlyIncome', form.netMonthlyIncome, 'current monthly take-home income (enter 0 if none)');
  } else if (step === 2) {
    const h = form.primaryResidence;
    if (h.ownsHome === 'yes') {
      const loan = h.hasMortgage === 'yes';
      asset('primaryResidence', h, 'homeValue');
      const homestead = planHomestead(form);
      if (homestead.error) errors['primaryResidence.exemptAmount'] = homestead.error;
      if (loan) {
        requireNumber('primaryResidence.mortgage1Owed', h.mortgage1Owed, 'first mortgage balance');
        if (h.mortgageCount === '2') requireNumber('primaryResidence.mortgage2Owed', h.mortgage2Owed, 'second mortgage balance');
        if (h.keepHome === 'yes') {
          requireNumber('primaryResidence.monthlyMortgagePayment', h.monthlyMortgagePayment, 'combined ongoing mortgage payment', 0.01);
          const az = form.state === 'Arizona' && h.behind === 'yes' && h.courtApprovedDirect !== 'yes';
          if (h.behind === 'yes' && h.mortgageCount === '2' && az) requireNumber('primaryResidence.defaultedMonthlyPayment', h.defaultedMonthlyPayment, 'ongoing payment on delinquent loan(s)', 0.01, Number(h.monthlyMortgagePayment) || 0);
          loanArrears('primaryResidence', h, az, h.mortgageCount === '2');
        }
      }
    }
  } else if (step === 3 && form.otherRealEstate.hasOtherRealEstate === 'yes') {
    if (!form.otherRealEstate.properties.length) errors.properties = 'Add at least one property, or select No.';
    form.otherRealEstate.properties.forEach((p, i) => {
      const key = `property.${i}`;
      const loan = p.hasLoan === 'yes';
      const liens = loan ? (Number(p.loan1Owed) || 0) + (p.loanCount === '2' ? Number(p.loan2Owed) || 0 : 0) : 0;
      asset(key, p, 'value', liens);
      if (loan) {
        requireNumber(`${key}.loan1Owed`, p.loan1Owed, 'loan balance');
        if (p.loanCount === '2') requireNumber(`${key}.loan2Owed`, p.loan2Owed, 'second loan balance');
        if (p.keepProperty === 'yes') {
          requireNumber(`${key}.monthlyPayment`, p.monthlyPayment, 'ongoing loan payment', 0.01);
          loanArrears(key, p, false, p.loanCount === '2');
        }
      }
    });
  } else if (step === 4) {
    requireNumber('vehicles.vehicleCount', form.vehicles.vehicleCount, 'vehicle count', 0, 20, true);
    Object.assign(errors, planVehicles(form).errors);
    form.vehicles.items.forEach((v, i) => {
      const key = `vehicle.${i}`;
      const loan = v.hasLoan === 'yes';
      requireNumber(`${key}.value`, v.value, 'vehicle value');
      optionalNumber(`${key}.otherLiens`, v.otherLiens, 'additional lien balance');
      if (loan) {
        requireNumber(`${key}.owed`, v.owed, 'total loan balance', 0.01);
        if (v.keep === 'yes' && v.payThroughPlan === 'yes') {
          requireNumber(`${key}.planInterestRate`, v.planInterestRate, 'assumed annual plan interest rate', 0, 100);
          requireChoice(`${key}.purchaseMoneyPersonalUse`, v.purchaseMoneyPersonalUse, 'purchase-money status', ['yes', 'no', 'unknown']);
          if (v.purchaseMoneyPersonalUse === 'yes' && v.debtDate && vehicleDaysSinceDebt(v.debtDate, form.filingDate) === null) errors[`${key}.debtDate`] = 'Enter a valid loan date on or before filing, or leave blank if unknown.';
        } else if (v.keep === 'yes') {
          requireNumber(`${key}.monthlyPayment`, v.monthlyPayment, 'ongoing car payment', 0.01);
          loanArrears(key, v);
          if (validNumber(v.arrearsAmount) && Number(v.arrearsAmount) > Number(v.owed)) errors[`${key}.arrearsAmount`] = 'Arrears cannot exceed the total entered balance.';
        } else optionalNumber(`${key}.surrenderDeficiency`, v.surrenderDeficiency, 'estimated deficiency', 0, Number(v.owed) || 0);
      }
    });
  } else if (step === 5) {
    if (form.taxes.owesTaxes === 'yes') {
      if (!form.taxes.items.length) errors.taxes = 'Add at least one tax debt, or select No.';
      form.taxes.items.forEach((t, i) => {
        requireNumber(`tax.${i}.amount`, t.amount, 'tax debt amount', 0.01);
        requireChoice(`tax.${i}.treatment`, t.treatment, 'tax treatment', ['priority', 'secured', 'nonpriority', 'nonpriority_nondischargeable', 'unknown']);
      });
    }
    if (form.domesticSupport.owesSupportArrears === 'yes') requireNumber('domesticSupport.arrearageAmount', form.domesticSupport.arrearageAmount, 'past-due support amount', 0.01);
    if (form.taxes.hasOtherPriorityDebts === 'yes') requireNumber('taxes.otherPriorityDebtAmount', form.taxes.otherPriorityDebtAmount, 'other priority debt amount', 0.01);
    requireNumber('taxes.unsecuredNonpriorityDebtAmount', form.taxes.unsecuredNonpriorityDebtAmount, 'general unsecured debt (enter 0 if none)');
  } else if (step === 6) {
    if (form.otherAssets.hasNonExemptAssets === 'yes') requireNumber('otherAssets.nonExemptAssetValue', form.otherAssets.nonExemptAssetValue, 'other nonexempt asset value');
    optionalNumber('otherAssets.liquidationCosts', form.otherAssets.liquidationCosts, 'estimated chapter 7 liquidation costs');
  } else if (step === 7) {
    requireNumber('attorneyAndTrustee.totalAttorneyFees', form.attorneyAndTrustee.totalAttorneyFees, 'total attorney fees');
    requireNumber('attorneyAndTrustee.paidBeforeFiling', form.attorneyAndTrustee.paidBeforeFiling, 'fees already paid', 0, Number(form.attorneyAndTrustee.totalAttorneyFees) || 0);
    requireNumber('attorneyAndTrustee.trusteePercent', form.attorneyAndTrustee.trusteePercent, 'trustee fee percentage', 0, 10);
  } else if (step === 8) {
    Object.entries(form.budget).forEach(([key, value]) => optionalNumber(`budget.${key}`, value, key === 'projectedUnsecuredMonthly' ? 'projected monthly unsecured distribution' : 'monthly expense'));
    if (!form.budgetConfirmed) errors.budgetConfirmed = 'Confirm that the entered budget is complete (blank expenses are treated as zero).';
    if (!Object.entries(form.budget).some(([key, value]) => key !== 'projectedUnsecuredMonthly' && validNumber(value))) errors.budget = 'Enter your monthly living expenses, or 0 if a category does not apply.';
  }
  return errors;
}

export function validateChapter13Form(form) {
  return Object.assign({}, ...Array.from({ length: 9 }, (_, step) => validateChapter13Step(step, form)));
}
