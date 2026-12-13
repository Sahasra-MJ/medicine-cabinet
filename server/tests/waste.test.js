const { wastedThisYear } = require('../utils/waste');

const now = new Date(2026, 11, 12);
const med = (expiryDate) => ({ expiryDate, pricePerTablet: 2.5, quantity: 4 });

test('counts only medicines that expired this year', () => {
  const items = [med('2026-03-31'), med('2026-12-31'), med('2025-06-30')];
  expect(wastedThisYear(items, now)).toBe(10);
});

test('a medicine without a price adds nothing', () => {
  expect(wastedThisYear([{ expiryDate: '2026-01-31', quantity: 5 }], now)).toBe(0);
});
