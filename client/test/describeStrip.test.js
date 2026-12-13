import test from 'node:test';
import assert from 'node:assert/strict';
import { describeStrip } from '../src/ocr/describeStrip.js';

const brands = { 'dolo 650': ['paracetamol'] };
const meds = [{ name: 'Dolo 650', ingredients: ['paracetamol'], member: { name: 'Mom' }, expiryDate: '2026-11-30' }];
const now = new Date('2026-12-12');

test('says whose it is and that it expired', () => {
  const out = describeStrip('DOLO-650 EXP 11/2026', meds, [], brands, now);
  assert.match(out, /Mom’s cabinet expired/);
});
test('admits when it cannot read', () => {
  assert.match(describeStrip('###', meds, [], brands, now), /could not read the name/);
});
