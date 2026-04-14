const mongoose = require('mongoose');

const PantryItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['Fruits & Vegetables', 'Dairy', 'Meat & Seafood', 'Bakery', 'Frozen', 'Beverages', 'Snacks', 'Household', 'Personal Care', 'Other'],
    default: 'Other'
  },
  quantity: { type: Number, required: true, min: 0 },
  unit: { type: String, default: 'pcs', enum: ['pcs', 'kg', 'g', 'L', 'mL', 'pack', 'dozen'] },
  expiryDate: { type: Date, required: true },
  purchaseDate: { type: Date, default: Date.now },
  storageLocation: { type: String, enum: ['Fridge', 'Freezer', 'Pantry', 'Cabinet', 'Other'], default: 'Pantry' },
  brand: { type: String, trim: true, default: '' },
  notes: { type: String, trim: true, default: '' },
  isConsumed: { type: Boolean, default: false }
}, { timestamps: true });

// Virtual: days until expiry
PantryItemSchema.virtual('daysUntilExpiry').get(function () {
  const now = new Date();
  const diff = this.expiryDate - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

// Virtual: expiry status
PantryItemSchema.virtual('expiryStatus').get(function () {
  const days = this.daysUntilExpiry;
  if (days < 0) return 'expired';
  if (days <= 3) return 'critical';
  if (days <= 7) return 'warning';
  return 'good';
});

PantryItemSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('PantryItem', PantryItemSchema);
