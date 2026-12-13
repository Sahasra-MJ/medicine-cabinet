import test from 'node:test';
import assert from 'node:assert/strict';
import { ago } from '../src/time.js';

const NOW = Date.UTC(2026, 11, 12, 12, 0, 0);
const before = (min) => new Date(NOW - min * 60000);

test('ago: under a minute', () => assert.equal(ago(before(0), NOW), 'just now'));
test('ago: minutes', () => assert.equal(ago(before(25), NOW), '25 min ago'));
test('ago: hours', () => assert.equal(ago(before(190), NOW), '3h ago'));
test('ago: days', () => {
  assert.equal(ago(before(60 * 24), NOW), '1 day ago');
  assert.equal(ago(before(60 * 24 * 3), NOW), '3 days ago');
});
test('ago: a time in the future does not go negative', () => assert.equal(ago(before(-5), NOW), 'just now'));
