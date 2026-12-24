import test from 'node:test';
import assert from 'node:assert/strict';
import { editDollars } from '../lib/exemptions/currencyInput.mjs';
import { homeEquity,validMedian } from '../lib/exemptions/homestead.mjs';

function type(raw) {
  let value = '';
  for (const char of raw) {
    const result = editDollars(value,value + char,value.length+1,'insertText');
    assert.equal(result.caret,result.value.length);
    value = result.value;
  }
  return value;
}

test('dollar fields group as you type, preserving cents and trailing decimal point', () => {
  assert.equal(type('100000'),'100,000');
  assert.equal(type('1000.'),'1,000.');
  assert.equal(type('1234567.00'),'1,234,567.00');
  assert.equal(type('0.01'),'0.01');
  assert.equal(editDollars('', '$1,234.50').value,'1,234.50');
  assert.equal(editDollars('1,234','').value,'');
});
test('middle edits and deletion across separators retain a useful caret position', () => {
  assert.deepEqual(editDollars('12,345','129,345',3,'insertText'),{value:'129,345',caret:3});
  assert.deepEqual(editDollars('1,234','1,9234',3,'insertText'),{value:'19,234',caret:2});
  assert.deepEqual(editDollars('1,234','1234',1,'deleteContentBackward'),{value:'1,234',caret:1});
  assert.deepEqual(editDollars('1,234','1234',1,'deleteContentForward'),{value:'1,234',caret:2});
  assert.deepEqual(editDollars('1,234',',234',0,'deleteContentForward'),{value:'234',caret:0});
  assert.equal(editDollars('100,000','100,00',6,'deleteContentBackward').value,'10,000');
});
test('formatted amounts do not affect calculations or make bad pastes look valid', () => {
  assert.equal(homeEquity({value:type('500000.10'),mortgage:type('200000'),liens:type('10000'),share:'50'}).owned,145000.05);
  for (const raw of ['1,25','100.999','-5','1e6','12x']) {
    const value=editDollars('1,234',raw,raw.length,'insertFromPaste').value;
    assert.equal(value,raw);
    assert.equal(validMedian(value),false);
  }
});
