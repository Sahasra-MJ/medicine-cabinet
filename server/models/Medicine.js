const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    ingredients: { type: [String], default: [] }, // active ingredients, lowercase
    usedFor: { type: [String], default: [] }, // symptoms the family tagged, lowercase
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', default: null },
    quantity: { type: Number, min: 0, default: 0 }, // tablets / doses left
    dosesPerDay: { type: Number, min: 0, default: 0 }, // 0 = only when needed
    pricePerTablet: { type: Number, min: 0, default: 0 }, // rupees
    expiryDate: { type: Date, required: true },
    notes: { type: String, trim: true, maxlength: 300, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Medicine', medicineSchema);
