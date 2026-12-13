import test from 'node:test';
import assert from 'node:assert/strict';
import { KITS, checkKit } from '../src/kits.js';

const med = (name, ingredients, daysToExpiry = 10) => ({ name, ingredients, daysToExpiry, quantity: 2 });

test('marks have, expired and missing', () => {
  const out = checkKit(KITS.Travel, [med('Crocin', ['paracetamol']), med('Electral ORS', [], -1)]);
  assert.deepEqual(out.map((r) => r.status), ['have', 'missing', 'expired', 'missing', 'missing']);
});
