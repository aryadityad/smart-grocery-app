const mongoose = require('mongoose');

const PriceEntrySchema = new mongoose.Schema({
  itemName: { type: String, required: true, trim: true },
  normalizedName: { type: String, trim: true },
  category: {
    type: String,
    enum: ['Fruits & Vegetables', 'Dairy', 'Meat & Seafood', 'Bakery', 'Frozen', 'Beverages', 'Snacks', 'Household', 'Personal Care', 'Other'],
    default: 'Other'
  },
  store: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  unit: { type: String, default: 'pcs', enum: ['pcs', 'kg', 'g', 'L', 'mL', 'pack', 'dozen'] },
  quantity: { type: Number, default: 1, min: 0.1 },
  pricePerUnit: { type: Number, default: 0 },
  brand: { type: String, trim: true, default: '' },
  recordedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Pre-save: normalize name + compute pricePerUnit
PriceEntrySchema.pre('save', function (next) {
  this.normalizedName = this.itemName.toLowerCase().trim();
  this.pricePerUnit = this.quantity > 0 ? this.price / this.quantity : this.price;
  next();
});

module.exports = mongoose.model('PriceEntry', PriceEntrySchema);
