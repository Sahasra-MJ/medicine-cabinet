// Turns raw OCR text from a medicine strip into form values.
// When unsure it returns '' so the user types the value instead.
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DATE = new RegExp(
  `\\b(?:(\\d{1,2})[/.-])?(0?[1-9]|1[0-2]|(?:${MONTHS.join('|')})[A-Z]*)[ ./-]{1,2}(20\\d{2}|\\d{2})\\b`, 'g');

function toIso([, day, month, year]) {
  const y = year.length === 2 ? 2000 + Number(year) : Number(year);
  const m = /^\d/.test(month) ? Number(month) : MONTHS.indexOf(month.slice(0, 3)) + 1;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate(); // month-only means end of month
  const d = day && Number(day) >= 1 && Number(day) <= last ? Number(day) : last;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function parseExpiry(text) {
  const t = text.toUpperCase();
  const exp = t.search(/\bEXP|\bUSE BEFORE/);
  if (exp === -1) return '';
  const dates = [...t.matchAll(DATE)];
  // Two or more dates: expiry is always the later one (the other is manufacture).
  if (dates.length > 1) return dates.map(toIso).sort().at(-1);
  // A single date on a strip that also says MFG could be either, so don't guess.
  if (/\bMF[GD]/.test(t)) return '';
  const after = dates.find((m) => m.index > exp && m.index - exp < 30);
  return after ? toIso(after) : '';
}

const squash = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function parseName(text, knownNames) {
  const hay = squash(text);
  // longest first, so "dolo 650" wins over "dolo"
  const hit = [...knownNames].sort((a, b) => b.length - a.length)
    .find((n) => hay.includes(squash(n)));
  return hit ? hit.replace(/\b[a-z]/g, (c) => c.toUpperCase()) : '';
}
