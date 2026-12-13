// Example checklists, not medical advice. Edit them to suit your family.
const fever = { label: 'Paracetamol', ingredients: ['paracetamol'] };
const allergy = { label: 'Cetirizine or levocetirizine', ingredients: ['cetirizine', 'levocetirizine'] };
const antiseptic = { label: 'Povidone-iodine antiseptic', ingredients: ['povidone-iodine'] };
const ors = { label: 'ORS', name: /\bors\b|electral/i };
const bandage = { label: 'Bandages or plasters', name: /bandage|band-?aid|plaster/i };
const thermometer = { label: 'Thermometer', name: /thermometer/i };

export const KITS = {
  Travel: [fever, allergy, ors, antiseptic, bandage],
  Monsoon: [fever, ors, antiseptic, thermometer],
};

export function checkKit(items, meds) {
  return items.map((item) => {
    const matches = meds.filter((m) => (item.name
      ? item.name.test(m.name)
      : m.ingredients.some((i) => item.ingredients.includes(i))));
    const usable = matches.filter((m) => m.daysToExpiry >= 0 && m.quantity > 0);
    const expired = matches.filter((m) => m.daysToExpiry < 0);
    const status = usable.length ? 'have' : expired.length ? 'expired' : 'missing';
    const found = status === 'have' ? usable : status === 'expired' ? expired : [];
    return { label: item.label, status, found: found.map((m) => m.name) };
  });
}
