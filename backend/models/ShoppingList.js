const mongoose = require('mongoose');

const ShoppingItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['Fruits & Vegetables', 'Dairy', 'Meat & Seafood', 'Bakery', 'Frozen', 'Beverages', 'Snacks', 'Household', 'Personal Care', 'Other'],
    default: 'Other'
  },
  quantity: { type: Number, default: 1, min: 1 },
  unit: { type: String, default: 'pcs', enum: ['pcs', 'kg', 'g', 'L', 'mL', 'pack', 'dozen'] },
  estimatedPrice: { type: Number, default: 0, min: 0 },
  actualPrice: { type: Number, default: 0, min: 0 },
  isPurchased: { type: Boolean, default: false },
  store: { type: String, trim: true, default: '' },
  note: { type: String, trim: true, default: '' },
  purchasedAt: { type: Date, default: null }
}, { timestamps: true });

const ShoppingListSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  date: { type: Date, default: Date.now },
  isCompleted: { type: Boolean, default: false },
  totalBudget: { type: Number, default: 0, min: 0 },
  items: [ShoppingItemSchema]
}, { timestamps: true });

// Virtual: total spent
ShoppingListSchema.virtual('totalSpent').get(function () {
  return this.items
    .filter(i => i.isPurchased)
    .reduce((sum, i) => sum + (i.actualPrice || i.estimatedPrice) * i.quantity, 0);
});

// Virtual: estimated total
ShoppingListSchema.virtual('estimatedTotal').get(function () {
  return this.items.reduce((sum, i) => sum + i.estimatedPrice * i.quantity, 0);
});

ShoppingListSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('ShoppingList', ShoppingListSchema);
