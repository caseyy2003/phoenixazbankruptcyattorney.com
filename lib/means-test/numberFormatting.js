export function isBlankNumericInput(value) {
  return value === null || value === undefined || (typeof value === 'string' && value.trim() === '');
}

// Accept complete US monetary amounts. Invalid text must retain its meaning
// for validation: never strip minus signs, letters or extra decimal points.
const MONEY_PATTERN = /^\$?\s*(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?|\.\d{1,2})$/;

export function parseFormattedNumber(value) {
  if (isBlankNumericInput(value)) return NaN;
  if (typeof value !== 'number' && (typeof value !== 'string' || !MONEY_PATTERN.test(value.trim()))) {
    return NaN;
  }

  const amount = typeof value === 'number' ? value : Number(value.trim().replace(/[$,\s]/g, ''));
  return Number.isFinite(amount) && amount >= 0 && Number.isSafeInteger(Math.round(amount * 100))
    ? amount
    : NaN;
}

export function formatNumericInput(value) {
  if (isBlankNumericInput(value)) return '';
  if (!Number.isFinite(parseFormattedNumber(value))) return String(value);

  const normalized = String(value).trim().replace(/[$,\s]/g, '');
  const [wholePart, decimalPart] = normalized.split('.');
  const formattedWhole = (wholePart || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  // Retain the existing two-decimal display behavior for calculated numbers.
  return decimalPart === undefined ? formattedWhole : `${formattedWhole}.${decimalPart.slice(0, 2)}`;
}

export function editableNumericInput(value) {
  // Remove display grouping only from a valid amount. Malformed pasted values
  // must remain unchanged so validation can request a correction.
  return Number.isFinite(parseFormattedNumber(value))
    ? String(value).trim().replace(/[$,\s]/g, '')
    : value;
}
