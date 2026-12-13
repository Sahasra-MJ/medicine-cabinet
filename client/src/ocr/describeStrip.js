import { parseExpiry, parseName } from './parseStrip.js';
import { allergyWarnings } from '../allergy.js';

const squash = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const day = (d) => new Date(d).toLocaleDateString('en-IN',
  { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

// Builds the sentences to show and speak. It never says whether to take anything.
export function describeStrip(text, meds, members, brands, now = new Date()) {
  const seen = squash(text);
  const hits = meds.filter((m) => squash(m.name).length >= 4 && seen.includes(squash(m.name)));
  const longest = Math.max(0, ...hits.map((m) => squash(m.name).length));
  const saved = hits.filter((m) => squash(m.name).length === longest);
  const name = saved[0]?.name || parseName(text, Object.keys(brands).filter((k) => !k.startsWith('_')));
  if (!name) return 'I could not read the name. Try again in better light, or ask someone to check.';

  const today = now.toISOString().slice(0, 10);
  const when = (d) => `${String(d).slice(0, 10) < today ? 'expired' : 'expires'} on ${day(d)}`;
  const lines = [`This looks like ${name}.`];
  if (!saved.length) lines.push('It is not saved in your cabinet.');
  saved.forEach((m) => lines.push(
    `The saved pack in ${m.member ? `${m.member.name}’s` : 'the family'} cabinet ${when(m.expiryDate)}.`));
  const printed = parseExpiry(text);
  lines.push(printed ? `I read that this strip ${when(printed)}.` : 'I could not read the date on this strip.');

  const ingredients = saved[0]?.ingredients || brands[name.toLowerCase()] || [];
  return [...lines, ...allergyWarnings(members, ingredients, brands)].join(' ');
}
