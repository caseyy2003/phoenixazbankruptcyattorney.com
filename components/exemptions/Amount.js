import React from 'react';
import { editDollars } from '../../lib/exemptions/currencyInput.mjs';
import styles from './HomesteadEstimator.module.css';

export default function Amount({label, hint, value, onChange, percent}) {
  function changeAmount(event) {
    const field = event.currentTarget;
    if (percent) return onChange(field.value);
    const edit = editDollars(value ?? '', field.value, field.selectionStart, event.nativeEvent.inputType);
    onChange(edit.value);
    // Restore the caret after React updates the controlled input, even when
    // only a comma was deleted and the formatted value did not change.
    queueMicrotask(() => {
      if (field === document.activeElement && field.value === edit.value) {
        field.setSelectionRange(edit.caret, edit.caret);
      }
    });
  }
  return <label className={styles.field}>
    {label}
    <span className={styles.amount}>
      {!percent && <span aria-hidden="true">$</span>}
      <input type="text" inputMode="decimal" autoComplete="off" value={value ?? ''}
        onChange={changeAmount} maxLength={20} />
      {percent && <span>%</span>}
    </span>
    <small>{hint}</small>
  </label>;
}
