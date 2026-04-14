const express = require('express');
const router = express.Router();
const Budget = require('../models/Budget');

// GET budget for current month or by ?month=&year=
router.get('/', async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month) || now.getMonth() + 1;
    const year = parseInt(req.query.year) || now.getFullYear();
    let budget = await Budget.findOne({ month, year });
    if (!budget) {
      budget = await Budget.create({ month, year, totalBudget: 0, expenses: [] });
    }
    res.json({ success: true, data: budget });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET all budgets (history)
router.get('/history', async (req, res) => {
  try {
    const budgets = await Budget.find().sort({ year: -1, month: -1 });
    res.json({ success: true, data: budgets });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT set/update budget limit
router.put('/set', async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.body.month) || now.getMonth() + 1;
    const year = parseInt(req.body.year) || now.getFullYear();
    const budget = await Budget.findOneAndUpdate(
      { month, year },
      { totalBudget: req.body.totalBudget },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ success: true, data: budget });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// POST add expense
router.post('/expense', async (req, res) => {
  try {
    const now = new Date();
    const month = parseInt(req.body.month) || now.getMonth() + 1;
    const year = parseInt(req.body.year) || now.getFullYear();
    let budget = await Budget.findOne({ month, year });
    if (!budget) {
      budget = await Budget.create({ month, year, totalBudget: 0, expenses: [] });
    }
    budget.expenses.push(req.body);
    await budget.save();
    res.status(201).json({ success: true, data: budget });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE expense
router.delete('/expense/:budgetId/:expenseId', async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.budgetId);
    if (!budget) return res.status(404).json({ success: false, message: 'Budget not found' });
    budget.expenses.pull(req.params.expenseId);
    await budget.save();
    res.json({ success: true, data: budget });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
