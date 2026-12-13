const mongoose = require('mongoose');

// Kept after an expired medicine is removed, so the yearly total doesn't shrink
module.exports = mongoose.model('Waste', new mongoose.Schema({
  name: String,
  pricePerTablet: Number,
  quantity: Number,
  expiryDate: Date,
}));
