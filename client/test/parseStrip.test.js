import test from 'node:test';
import assert from 'node:assert/strict';
import { parseExpiry, parseName } from '../src/ocr/parseStrip.js';

test('reads common expiry formats as end of month', () => {
  assert.equal(parseExpiry('EXP 08/2027'), '2027-08-31');
  assert.equal(parseExpiry('Exp. Date: FEB 28'), '2028-02-29');
  assert.equal(parseExpiry('EXPIRY 04-27'), '2027-04-30');
});
test('picks expiry over manufacture date', () => {
  assert.equal(parseExpiry('MFG.DATE EXP.DATE\n01/2025 12/2027'), '2027-12-31');
});
test('does not guess', () => {
  assert.equal(parseExpiry('MFG 01/2025 EXP ??'), '');
  assert.equal(parseExpiry('08/2027'), '');
});
test('finds a known brand', () => {
  assert.equal(parseName('DOLO-650\nParacetamol', ['dolo', 'dolo 650']), 'Dolo 650');
});
