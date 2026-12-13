const Medicine = require('../models/Medicine');
const Waste = require('../models/Waste');
const { wastedThisYear } = require('../utils/waste');
const ingredientMap = require('../data/ingredients.json');
const { validateMedicine, toList } = require('../middleware/validate');
const { describe } = require('../utils/expiry');
const { lookupIngredients, checkBeforeBuy, findDuplicateGroups } = require('../utils/duplicate');
const Dose = require('../models/Dose');
const doseGaps = require('../data/doseGaps.json');
const interactionData = require('../data/interactions.json');
const { checkDoseGap, doseGapMessage } = require('../utils/dosing');
const { findInteractions, findCabinetInteractions } = require('../utils/interactions');
const { daysToExpiry } = require('../utils/expiry');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// in-date first (soonest expiry first), expired ones last
const byUsefulness = (a, b) => {
  const ea = a.daysToExpiry < 0;
  const eb = b.daysToExpiry < 0;
  if (ea !== eb) return ea ? 1 : -1;
  return a.daysToExpiry - b.daysToExpiry;
};

const create = wrap(async (req, res) => {
  const { errors, value } = validateMedicine(req.body);
  if (errors.length) return res.status(400).json({ error: 'Validation failed', details: errors });

  // Known brand and no ingredient typed -> fill it in from the map
  if (!value.ingredients || !value.ingredients.length) {
    value.ingredients = lookupIngredients(value.name, ingredientMap) || [];
  }
  const med = await Medicine.create(value);
  res.status(201).json(describe(med));
});

const list = wrap(async (req, res) => {
  const { status } = req.query;
  const valid = ['expired', 'expiring', 'soon', 'safe'];
  if (status && !valid.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${valid.join(', ')}` });
  }
  const meds = await Medicine.find().populate('member', 'name relation');
  let result = meds.map((m) => describe(m));
  if (status) result = result.filter((m) => m.status === status);
  res.json(result.sort(byUsefulness));
});

const getOne = wrap(async (req, res) => {
  const med = await Medicine.findById(req.params.id).populate('member', 'name relation');
  if (!med) return res.status(404).json({ error: 'Medicine not found' });
  res.json(describe(med));
});

const update = wrap(async (req, res) => {
  const { errors, value } = validateMedicine(req.body, true);
  if (errors.length) return res.status(400).json({ error: 'Validation failed', details: errors });
  const med = await Medicine.findByIdAndUpdate(req.params.id, value, {
    new: true,
    runValidators: true,
  });
  if (!med) return res.status(404).json({ error: 'Medicine not found' });
  res.json(describe(med));
});

const remove = wrap(async (req, res) => {
  const med = await Medicine.findByIdAndDelete(req.params.id);
  if (!med) return res.status(404).json({ error: 'Medicine not found' });
  if (describe(med).status === 'expired' && med.pricePerTablet > 0 && med.quantity > 0) {
    const { name, pricePerTablet, quantity, expiryDate } = med;
    await Waste.create({ name, pricePerTablet, quantity, expiryDate });
  }
  res.json({ message: 'Medicine removed', id: med._id });
});

const search = wrap(async (req, res) => {
  const symptom = String(req.query.symptom || '').trim().toLowerCase();
  if (!symptom) return res.status(400).json({ error: 'symptom query is required, e.g. ?symptom=headache' });
  const meds = await Medicine.find({ usedFor: new RegExp(escapeRegex(symptom), 'i') }).populate(
    'member',
    'name relation'
  );
  res.json(meds.map((m) => describe(m)).sort(byUsefulness));
});

// "Used one": checks the dose gap by ingredient, then logs it and takes one off the stock
const logDose = wrap(async (req, res) => {
  const med = await Medicine.findById(req.params.id);
  if (!med) return res.status(404).json({ error: 'Medicine not found' });
  if (med.quantity <= 0) return res.status(400).json({ error: 'No tablets left to take' });

  const since = new Date(Date.now() - 48 * 3600000);
  const recent = await Dose.find({ takenAt: { $gte: since } });
  const warning = checkDoseGap(med.ingredients, recent, doseGaps);
  if (warning && !req.body.force) {
    return res.status(409).json({ error: 'Too soon for another dose', warning: { ...warning, message: doseGapMessage(warning) } });
  }

  const dose = await Dose.create({
    medicine: med._id, medicineName: med.name, ingredients: med.ingredients, member: med.member,
  });
  med.quantity -= 1;
  await med.save();
  await med.populate('member', 'name relation');
  res.status(201).json({ medicine: describe(med), dose });
});

const check = wrap(async (req, res) => {
  const name = String(req.query.name || '').trim();
  if (!name) return res.status(400).json({ error: 'name query is required, e.g. ?name=Crocin' });
  const cabinet = await Medicine.find();
  const result = checkBeforeBuy({ name, ingredients: toList(req.query.ingredients) }, cabinet, ingredientMap);
  res.json({
    name,
    known: result.known,
    ingredients: result.ingredients,
    matches: result.matches.map((m) => ({ ...m, medicine: describe(m.medicine) })),
    expiredMatches: result.expiredMatches.map((m) => ({ ...m, medicine: describe(m.medicine) })),
    interactions: cabinet
      .filter((m) => daysToExpiry(m.expiryDate) >= 0)
      .flatMap((m) => findInteractions(result.ingredients, m.ingredients, interactionData)
        .map((hit) => ({ medicine: m.name, ...hit }))),
  });
});

const alerts = wrap(async (req, res) => {
  const cabinet = await Medicine.find();
  const all = cabinet.map((m) => describe(m));
  const removed = await Waste.find();
  res.json({
    wastedThisYear: wastedThisYear([...cabinet, ...removed]),
    expired: all.filter((m) => m.status === 'expired'),
    expiringSoon: all.filter((m) => m.status === 'expiring'),
    runningLow: all.filter((m) => m.runningLow && m.status !== 'expired'),
    wasteWarnings: all.filter((m) => m.wasteWarning),
    duplicates: findDuplicateGroups(cabinet),
    interactions: findCabinetInteractions(cabinet, interactionData),
  });
});

module.exports = { create, list, getOne, update, remove, search, check, alerts, logDose };
