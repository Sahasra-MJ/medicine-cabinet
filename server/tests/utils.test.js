const { daysToExpiry, expiryStatus, stockDaysLeft, describe: describeMed } = require('../utils/expiry');
const { checkBeforeBuy, findDuplicateGroups, lookupIngredients } = require('../utils/duplicate');
const map = require('../data/ingredients.json');

const NOW = new Date(2026, 11, 12); // 12 Dec 2026, local
const med = (name, ingredients, expiry, extra = {}) => ({
  name, ingredients, expiryDate: new Date(expiry), quantity: 10, dosesPerDay: 0, ...extra,
});

describe('expiry helpers', () => {
  test('counts calendar days to expiry', () => {
    expect(daysToExpiry('2026-12-12', NOW)).toBe(0);
    expect(daysToExpiry('2026-12-31', NOW)).toBe(19);
    expect(daysToExpiry('2026-12-11', NOW)).toBe(-1);
  });

  test('status buckets', () => {
    expect(expiryStatus(-1)).toBe('expired');
    expect(expiryStatus(0)).toBe('expiring');
    expect(expiryStatus(30)).toBe('expiring');
    expect(expiryStatus(31)).toBe('soon');
    expect(expiryStatus(90)).toBe('soon');
    expect(expiryStatus(91)).toBe('safe');
  });

  test('stock days: only-when-needed returns null', () => {
    expect(stockDaysLeft(10, 2)).toBe(5);
    expect(stockDaysLeft(7, 2)).toBe(3);
    expect(stockDaysLeft(10, 0)).toBeNull();
  });

  test('flags waste when stock outlasts expiry, and low stock', () => {
    const waste = describeMed(med('X', [], '2026-12-22', { quantity: 40, dosesPerDay: 2 }), NOW);
    expect(waste.stockDaysLeft).toBe(20);
    expect(waste.wasteWarning).toBe(true);
    const low = describeMed(med('Y', [], '2027-06-01', { quantity: 4, dosesPerDay: 2 }), NOW);
    expect(low.runningLow).toBe(true);
    expect(low.wasteWarning).toBe(false);
  });
});

describe('ingredient matching', () => {
  const cabinet = [
    med('Dolo 650', ['paracetamol'], '2027-03-01'),
    med('Old Crocin', ['paracetamol'], '2026-01-01'),
  ];

  test('different brand, same ingredient is found', () => {
    expect(lookupIngredients('Crocin', map)).toEqual(['paracetamol']);
    const r = checkBeforeBuy({ name: 'Crocin' }, cabinet, map, NOW);
    expect(r.matches.map((m) => m.medicine.name)).toEqual(['Dolo 650']);
    expect(r.expiredMatches.map((m) => m.medicine.name)).toEqual(['Old Crocin']);
  });

  test('combination brand overlaps on one ingredient', () => {
    const r = checkBeforeBuy({ name: 'Combiflam' }, cabinet, map, NOW);
    expect(r.matches[0].sharedIngredients).toEqual(['paracetamol']);
  });

  test('unknown brand falls back to same-name match', () => {
    const r = checkBeforeBuy({ name: 'Mystery Syrup' }, [med('mystery syrup', [], '2027-01-01')], map, NOW);
    expect(r.known).toBe(false);
    expect(r.matches).toHaveLength(1);
  });

  test('duplicate groups ignore expired medicines', () => {
    const groups = findDuplicateGroups(
      [...cabinet, med('Calpol', ['paracetamol'], '2027-05-01')],
      NOW
    );
    expect(groups).toEqual([{ ingredient: 'paracetamol', medicines: ['Dolo 650', 'Calpol'] }]);
  });
});
