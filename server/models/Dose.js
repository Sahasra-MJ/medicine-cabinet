const mongoose = require('mongoose');

// One row per "Used one". Ingredients are copied so the history still makes
// sense if the medicine is later edited or removed.
module.exports = mongoose.model('Dose', new mongoose.Schema({
  medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine' },
  medicineName: { type: String, required: true },
  ingredients: { type: [String], default: [] },
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', default: null },
  takenAt: { type: Date, default: Date.now, index: true },
}));
