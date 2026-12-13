const { daysToExpiry } = require('./expiry');

/** Rupees of unused tablets on medicines that expired during the current year. */
function wastedThisYear(items, now = new Date()) {
  const total = items
    .filter((m) => new Date(m.expiryDate).getUTCFullYear() === now.getFullYear())
    .filter((m) => daysToExpiry(m.expiryDate, now) < 0)
    .reduce((sum, m) => sum + (m.pricePerTablet || 0) * (m.quantity || 0), 0);
  return Math.round(total * 100) / 100;
}

module.exports = { wastedThisYear };
