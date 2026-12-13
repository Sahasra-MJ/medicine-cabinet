import test from 'node:test';
import assert from 'node:assert/strict';
import { allergyWarnings } from '../src/allergy.js';

const map = { combiflam: ['ibuprofen', 'paracetamol'] };
const mom = (a) => [{ name: 'Mom', allergies: [a] }];

test('a brand name warns about its ingredients', () => {
  assert.equal(allergyWarnings(mom('combiflam'), ['ibuprofen'], map).length, 1);
});
test('penicillin covers amoxicillin, dust matches nothing', () => {
  assert.equal(allergyWarnings(mom('penicillin'), ['amoxicillin'], map).length, 1);
  assert.equal(allergyWarnings(mom('dust'), ['ibuprofen'], map).length, 0);
});
