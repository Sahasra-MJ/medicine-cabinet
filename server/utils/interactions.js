const { daysToExpiry } = require('./expiry');

const matchesSide = (side, ingredient, classes) =>
  side === ingredient || (classes[side] || []).includes(ingredient);

/** Rules that apply between two ingredient lists. Same-ingredient pairs are left to the duplicate check. */
function findInteractions(listA, listB, data) {
  const { classes = {}, rules = [] } = data;
  const found = [];
  const seen = new Set();
  for (const x of listA || []) {
    for (const y of listB || []) {
      if (x === y) continue;
      const key = [x, y].sort().join('|');
      if (seen.has(key)) continue;
      const rule = rules.find((r) =>
        (matchesSide(r.a, x, classes) && matchesSide(r.b, y, classes)) ||
        (matchesSide(r.a, y, classes) && matchesSide(r.b, x, classes)));
      if (!rule) continue;
      seen.add(key);
      found.push({ level: rule.level, why: rule.why, ingredients: [x, y] });
    }
  }
  return found;
}

/**
 * Risky pairs among in-date medicines already at home. Medicines kept for two
 * different people are skipped, since nobody takes both.
 */
function findCabinetInteractions(cabinet, data, now = new Date()) {
  const live = cabinet.filter((m) => daysToExpiry(m.expiryDate, now) >= 0);
  const out = [];
  for (let i = 0; i < live.length; i++) {
    for (let j = i + 1; j < live.length; j++) {
      const a = live[i];
      const b = live[j];
      if (a.member && b.member && String(a.member._id || a.member) !== String(b.member._id || b.member)) continue;
      for (const hit of findInteractions(a.ingredients, b.ingredients, data)) {
        out.push({ medicines: [a.name, b.name], ...hit });
      }
    }
  }
  return out;
}

module.exports = { findInteractions, findCabinetInteractions };
