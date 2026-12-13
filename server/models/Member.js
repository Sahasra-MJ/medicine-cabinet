const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    allergies: { type: [String], default: [] }, // ingredient names, lowercase
    relation: { type: String, trim: true, maxlength: 40, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Member', memberSchema);
