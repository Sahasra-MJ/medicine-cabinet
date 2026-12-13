const { daysToExpiry } = require('./expiry');

const normalize = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

/** Look up a brand in the ingredient map. Returns an array or null if unknown. */
function lookupIngredients(name, map) {
  const hit = map[normalize(name)];
  return Array.isArray(hit) ? hit : null;
}

const shared = (a, b) => a.filter((x) => b.includes(x));

/**
 * "Before you buy" check. Compares active ingredients, not brand names,
 * so Crocin matches Dolo 650 (both paracetamol).
 */
function checkBeforeBuy({ name, ingredients }, cabinet, map, now = new Date()) {
  const known = lookupIngredients(name, map);
  const wanted = ingredients && ingredients.length ? ingredients : known || [];
  const matches = [];
  const expiredMatches = [];

  for (const med of cabinet) {
    const common = shared(wanted, med.ingredients || []);
    const sameName = normalize(med.name) === normalize(name);
    if (!common.length && !sameName) continue;
    const entry = { medicine: med, sharedIngredients: common };
    if (daysToExpiry(med.expiryDate, now) < 0) expiredMatches.push(entry);
    else matches.push(entry);
  }
  return { known: wanted.length > 0, ingredients: wanted, matches, expiredMatches };
}

/** Ingredients that appear in 2+ in-date medicines already in the cabinet. */
function findDuplicateGroups(cabinet, now = new Date()) {
  const byIngredient = {};
  for (const med of cabinet) {
    if (daysToExpiry(med.expiryDate, now) < 0) continue;
    for (const ing of med.ingredients || []) {
      (byIngredient[ing] = byIngredient[ing] || []).push(med.name);
    }
  }
  return Object.entries(byIngredient)
    .filter(([, names]) => names.length > 1)
    .map(([ingredient, medicines]) => ({ ingredient, medicines }));
}

module.exports = { normalize, lookupIngredients, checkBeforeBuy, findDuplicateGroups };
