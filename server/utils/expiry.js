const DAY_MS = 86400000;

/**
 * Whole days from today until the expiry date (negative if already expired).
 * Expiry dates are stored as UTC midnight (what <input type="date"> sends),
 * so we compare calendar dates, not timestamps, to avoid off-by-one bugs.
 */
function daysToExpiry(expiryDate, now = new Date()) {
  const exp = new Date(expiryDate);
  const e = Date.UTC(exp.getUTCFullYear(), exp.getUTCMonth(), exp.getUTCDate());
  const n = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((e - n) / DAY_MS);
}

/** expired (<0), expiring (0-30), soon (31-90), safe (>90) */
function expiryStatus(days) {
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring';
  if (days <= 90) return 'soon';
  return 'safe';
}

/** How many days the remaining tablets last. null when taken "only when needed". */
function stockDaysLeft(quantity, dosesPerDay) {
  if (!dosesPerDay || dosesPerDay <= 0) return null;
  return Math.floor(quantity / dosesPerDay);
}

/** Adds computed fields to a medicine (plain object or mongoose doc). */
function describe(med, now = new Date()) {
  const plain = typeof med.toObject === 'function' ? med.toObject() : { ...med };
  const days = daysToExpiry(plain.expiryDate, now);
  const stockDays = stockDaysLeft(plain.quantity, plain.dosesPerDay);
  return {
    ...plain,
    daysToExpiry: days,
    status: expiryStatus(days),
    stockDaysLeft: stockDays,
    runningLow: stockDays !== null && stockDays <= 3,
    // more stock than time before expiry: the rest will go to waste
    wasteWarning: stockDays !== null && days >= 0 && stockDays > days,
  };
}

module.exports = { daysToExpiry, expiryStatus, stockDaysLeft, describe };
