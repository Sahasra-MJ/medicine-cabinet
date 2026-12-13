const Member = require('../models/Member');
const Medicine = require('../models/Medicine');

const { toList } = require('../middleware/validate');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const create = wrap(async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  if (!name) return res.status(400).json({ error: 'Validation failed', details: ['name is required'] });
  const member = await Member.create({ name, relation: req.body.relation });
  res.status(201).json(member);
});

const list = wrap(async (req, res) => {
  res.json(await Member.find().sort('name'));
});

const update = wrap(async (req, res) => {
  const member = await Member.findByIdAndUpdate(
    req.params.id, { allergies: toList(req.body.allergies) }, { new: true }
  );
  if (!member) return res.status(404).json({ error: 'Member not found' });
  res.json(member);
});

const remove = wrap(async (req, res) => {
  const member = await Member.findByIdAndDelete(req.params.id);
  if (!member) return res.status(404).json({ error: 'Member not found' });
  await Medicine.updateMany({ member: member._id }, { member: null }); // keep the medicines
  res.json({ message: 'Member removed', id: member._id });
});

module.exports = { create, list, update, remove };
