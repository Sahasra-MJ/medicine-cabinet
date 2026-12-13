const HOUR_MS = 3600000;

/**
 * Looks for a dose taken too recently. Works on active ingredients, not
 * brands, so Dolo 650 followed by Crocin still counts (both paracetamol).
 * Returns the worst offender (longest wait left) or null when it is fine.
 */
function checkDoseGap(ingredients, recentDoses, gaps, now = new Date()) {
  let worst = null;
  for (const ingredient of ingredients || []) {
    const gapHours = gaps[ingredient];
    if (typeof gapHours !== 'number') continue;
    const last = recentDoses
      .filter((d) => (d.ingredients || []).includes(ingredient))
      .reduce((a, d) => (!a || new Date(d.takenAt) > new Date(a.takenAt) ? d : a), null);
    if (!last) continue;
    const elapsed = now - new Date(last.takenAt);
    const waitMs = gapHours * HOUR_MS - elapsed;
    if (waitMs > 0 && (!worst || waitMs > worst.waitMs)) {
      worst = {
        ingredient,
        gapHours,
        takenAt: new Date(last.takenAt),
        medicineName: last.medicineName,
        minutesAgo: Math.max(0, Math.round(elapsed / 60000)),
        waitMinutes: Math.ceil(waitMs / 60000),
        waitMs,
      };
    }
  }
  if (worst) delete worst.waitMs;
  return worst;
}

function spell(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h ${m}m` : `${h}h`;
}

function doseGapMessage(w) {
  return `You took ${w.ingredient} ${spell(w.minutesAgo)} ago (${w.medicineName}). ` +
    `The usual gap is at least ${w.gapHours} hours, so wait about ${spell(w.waitMinutes)} more.`;
}

module.exports = { checkDoseGap, doseGapMessage, spell };
