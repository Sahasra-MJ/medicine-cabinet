const mongoose = require('mongoose');

const isBlank = (v) => v === undefined || v === null || v === '';

// "fever, Headache" or ["fever","Headache"] -> ["fever","headache"]
function toList(value) {
  const raw = Array.isArray(value) ? value : String(value || '').split(',');
  return [...new Set(raw.map((x) => String(x).trim().toLowerCase()).filter(Boolean))];
}

/**
 * Validates a medicine payload. With partial=true only the fields that were
 * sent are checked (used by PUT). Returns { errors, value }.
 */
function validateMedicine(body, partial = false) {
  const errors = [];
  const value = {};
  const has = (k) => body[k] !== undefined;

  if (!partial || has('name')) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) errors.push('name is required');
    else if (name.length > 80) errors.push('name must be 80 characters or fewer');
    else value.name = name;
  }

  if (!partial || has('expiryDate')) {
    const d = new Date(body.expiryDate);
    if (isBlank(body.expiryDate) || Number.isNaN(d.getTime())) {
      errors.push('expiryDate is required and must be a valid date');
    } else value.expiryDate = d;
  }

  for (const key of ['quantity', 'dosesPerDay', 'pricePerTablet']) {
    if (has(key) && !isBlank(body[key])) {
      const n = Number(body[key]);
      if (!Number.isFinite(n) || n < 0) errors.push(`${key} must be a number, 0 or more`);
      else value[key] = n;
    }
  }

  if (has('usedFor')) value.usedFor = toList(body.usedFor);
  if (has('ingredients')) value.ingredients = toList(body.ingredients);

  if (has('member')) {
    if (isBlank(body.member)) value.member = null;
    else if (!mongoose.isValidObjectId(body.member)) errors.push('member must be a valid id');
    else value.member = body.member;
  }

  if (has('notes')) {
    if (String(body.notes).length > 300) errors.push('notes must be 300 characters or fewer');
    else value.notes = String(body.notes).trim();
  }

  return { errors, value };
}

module.exports = { validateMedicine, toList };
