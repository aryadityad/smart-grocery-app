const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
  description: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  category: {
    type: String,
    enum: ['Fruits & Vegetables', 'Dairy', 'Meat & Seafood', 'Bakery', 'Frozen', 'Beverages', 'Snacks', 'Household', 'Personal Care', 'Other'],
    default: 'Other'
  },
  store: { type: String, trim: true, default: '' },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

const BudgetSchema = new mongoose.Schema({
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true },
  totalBudget: { type: Number, required: true, min: 0 },
  expenses: [ExpenseSchema],
  notes: { type: String, trim: true, default: '' }
}, { timestamps: true });

// Virtual: total spent
BudgetSchema.virtual('totalSpent').get(function () {
  return this.expenses.reduce((sum, e) => sum + e.amount, 0);
});

// Virtual: remaining
BudgetSchema.virtual('remaining').get(function () {
  return this.totalBudget - this.totalSpent;
});

// Virtual: percentage used
BudgetSchema.virtual('percentageUsed').get(function () {
  if (this.totalBudget === 0) return 0;
  return Math.round((this.totalSpent / this.totalBudget) * 100);
});

// Virtual: spending by category
BudgetSchema.virtual('spendingByCategory').get(function () {
  const map = {};
  this.expenses.forEach(e => {
    map[e.category] = (map[e.category] || 0) + e.amount;
  });
  return map;
});

BudgetSchema.set('toJSON', { virtuals: true });

// Unique per month/year
BudgetSchema.index({ month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Budget', BudgetSchema);
