import React from 'react';
import { flushSync } from 'react-dom';
import { editableNumericInput, formatNumericInput } from '../../lib/means-test/numberFormatting';

export default function NumericInput({ value, onChange, ...props }) {
  function updateDisplay(nextValue) {
    if (nextValue !== value) onChange(nextValue);
  }

  function startEditing(event) {
    const input = event.currentTarget;
    // Let the native focus/select action finish before reading its selection.
    queueMicrotask(() => {
      if (!input.isConnected || input.ownerDocument.activeElement !== input) return;
      const displayed = input.value;
      const editable = editableNumericInput(displayed);
      if (editable === displayed) return;

      // A select-all replacement must not append to the previous amount.
      const position = (offset) => displayed.slice(0, offset).replace(/[$,\s]/g, '').length;
      const start = position(input.selectionStart);
      const end = position(input.selectionEnd);
      const direction = input.selectionDirection;
      flushSync(() => onChange(editable));
      input.setSelectionRange(start, end, direction);
    });
  }

  return (
    <input
      {...props}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onFocus={startEditing}
      onBlur={() => updateDisplay(formatNumericInput(value))}
    />
  );
}
