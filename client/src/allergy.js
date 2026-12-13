// Penicillin is a drug family people often know by name; amoxicillin belongs to it.
const GROUPS = { penicillin: ['amoxicillin'] };

// entry = what the family typed: a medicine that caused a reaction, or an ingredient
export function allergyWarnings(members, ingredients, brandMap) {
  return members.flatMap((m) => (m.allergies || []).flatMap((entry) => {
    const suspects = GROUPS[entry] || brandMap[entry] || [entry];
    const shared = suspects.filter((s) => ingredients.includes(s));
    return shared.length
      ? [`${m.name} listed “${entry}” as a problem. This contains ${shared.join(' + ')}.`]
      : [];
  }));
}
