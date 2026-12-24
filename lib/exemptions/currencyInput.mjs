// Keep editing as text to preserve cents, a trailing decimal and the caret.
// Only regroup incomplete commas during an edit to an already formatted value.
// Never silently turn a malformed paste such as "1,25" into 125.
const amount = /^\$?\s*(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$/;
export function editDollars(previous, next, position = next.length, type = '') {
  const unchanged = { value: next, caret: position };
  const edit = /^(insertText|deleteContentBackward|deleteContentForward)$/.test(type);
  const regroup = edit && previous.includes(',') && amount.test(previous)
    && /^(?=.*\d)[\d,]*(?:\.\d{0,2})?$/.test(next)
    && !next.includes(',,') && next.split(',').length <= previous.split(',').length;
  if (!amount.test(next.trim()) && !regroup) return unchanged;
  const plain = s => s.replace(/[$,\s]/g, '');
  const raw = plain(next);
  const value = raw.replace(/^\d+/, whole => whole.replace(/\B(?=(\d{3})+(?!\d))/g, ','));
  let offset = plain(next.slice(0, position)).length;
  // When backspacing or deleting a grouping mark, move to the other side of it.
  const forward = type === 'deleteContentForward' && value === previous && previous[position] === ',';
  let caret = 0;
  while (offset > 0 && caret < value.length) {
    if (value[caret++] !== ',') offset--;
  }
  if (forward && value[caret] === ',') caret++;
  return { value, caret };
}
