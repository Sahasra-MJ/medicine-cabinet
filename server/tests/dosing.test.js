const { checkDoseGap, doseGapMessage, spell } = require('../utils/dosing');
const { findInteractions, findCabinetInteractions } = require('../utils/interactions');
const gaps = require('../data/doseGaps.json');
const data = require('../data/interactions.json');

const NOW = new Date('2026-12-12T12:00:00Z');
const ago = (h) => new Date(NOW - h * 3600000);
const dose = (name, ingredients, h) => ({ medicineName: name, ingredients, takenAt: ago(h) });

describe('dose gap guard', () => {
  test('flags a second paracetamol dose after 1 hour', () => {
    const w = checkDoseGap(['paracetamol'], [dose('Dolo 650', ['paracetamol'], 1)], gaps, NOW);
    expect(w).toMatchObject({ ingredient: 'paracetamol', gapHours: 4, minutesAgo: 60, waitMinutes: 180 });
  });

  test('catches a different brand with the same ingredient', () => {
    const w = checkDoseGap(['paracetamol'], [dose('Crocin', ['paracetamol'], 2)], gaps, NOW);
    expect(w.medicineName).toBe('Crocin');
  });

  test('fine once the gap has passed', () => {
    expect(checkDoseGap(['paracetamol'], [dose('Dolo', ['paracetamol'], 4)], gaps, NOW)).toBeNull();
  });

  test('ignores other ingredients and ingredients without a known gap', () => {
    expect(checkDoseGap(['ibuprofen'], [dose('Dolo', ['paracetamol'], 1)], gaps, NOW)).toBeNull();
    expect(checkDoseGap(['metformin'], [dose('X', ['metformin'], 0.1)], gaps, NOW)).toBeNull();
  });

  test('combination tablet reports the longest wait', () => {
    const w = checkDoseGap(['ibuprofen', 'paracetamol'],
      [dose('Combiflam', ['ibuprofen', 'paracetamol'], 1)], gaps, NOW);
    expect(w.ingredient).toBe('ibuprofen');
    expect(w.waitMinutes).toBe(300);
  });

  test('message is plain language', () => {
    const w = checkDoseGap(['paracetamol'], [dose('Dolo 650', ['paracetamol'], 1)], gaps, NOW);
    expect(doseGapMessage(w)).toBe('You took paracetamol 1h ago (Dolo 650). The usual gap is at least 4 hours, so wait about 3h more.');
    expect(spell(45)).toBe('45 min');
  });
});

describe('interactions', () => {
  test('two anti-inflammatories are flagged', () => {
    const hits = findInteractions(['ibuprofen'], ['diclofenac'], data);
    expect(hits).toHaveLength(1);
    expect(hits[0].level).toBe('avoid');
  });

  test('specific rule beats the class rule', () => {
    expect(findInteractions(['aspirin'], ['ibuprofen'], data)[0].why).toMatch(/heart protection/);
  });

  test('same ingredient is left to the duplicate check', () => {
    expect(findInteractions(['ibuprofen'], ['ibuprofen'], data)).toEqual([]);
  });

  test('paracetamol alone does not clash with ibuprofen', () => {
    expect(findInteractions(['paracetamol'], ['ibuprofen'], data)).toEqual([]);
  });

  test('antihistamines are a caution, not an avoid', () => {
    expect(findInteractions(['cetirizine'], ['pheniramine'], data)[0].level).toBe('caution');
  });

  test('cabinet check skips expired medicines and other people\'s medicines', () => {
    const future = new Date(Date.now() + 100 * 86400000);
    const past = new Date(Date.now() - 100 * 86400000);
    const m = (name, ingredients, expiryDate, member) => ({ name, ingredients, expiryDate, member });
    const cab = [
      m('Combiflam', ['ibuprofen', 'paracetamol'], future, 'a'),
      m('Disprin', ['aspirin'], future, 'b'),
      m('Brufen old', ['ibuprofen'], past, null),
      m('Voveran', ['diclofenac'], future, 'a'),
    ];
    const out = findCabinetInteractions(cab, data);
    expect(out).toHaveLength(1);
    expect(out[0].medicines).toEqual(['Combiflam', 'Voveran']);
  });
});
