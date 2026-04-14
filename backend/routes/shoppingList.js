const express = require('express');
const router = express.Router();
const ShoppingList = require('../models/ShoppingList');

// GET all shopping lists
router.get('/', async (req, res) => {
  try {
    const lists = await ShoppingList.find().sort({ createdAt: -1 });
    res.json({ success: true, data: lists });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET single list
router.get('/:id', async (req, res) => {
  try {
    const list = await ShoppingList.findById(req.params.id);
    if (!list) return res.status(404).json({ success: false, message: 'List not found' });
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create new list
router.post('/', async (req, res) => {
  try {
    const list = new ShoppingList(req.body);
    await list.save();
    res.status(201).json({ success: true, data: list });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT update list
router.put('/:id', async (req, res) => {
  try {
    const list = await ShoppingList.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!list) return res.status(404).json({ success: false, message: 'List not found' });
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE list
router.delete('/:id', async (req, res) => {
  try {
    const list = await ShoppingList.findByIdAndDelete(req.params.id);
    if (!list) return res.status(404).json({ success: false, message: 'List not found' });
    res.json({ success: true, message: 'List deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST add item to list
router.post('/:id/items', async (req, res) => {
  try {
    const list = await ShoppingList.findById(req.params.id);
    if (!list) return res.status(404).json({ success: false, message: 'List not found' });
    list.items.push(req.body);
    await list.save();
    res.status(201).json({ success: true, data: list });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT update item in list
router.put('/:id/items/:itemId', async (req, res) => {
  try {
    const list = await ShoppingList.findById(req.params.id);
    if (!list) return res.status(404).json({ success: false, message: 'List not found' });
    const item = list.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    Object.assign(item, req.body);
    if (req.body.isPurchased && !item.purchasedAt) item.purchasedAt = new Date();
    await list.save();
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE item from list
router.delete('/:id/items/:itemId', async (req, res) => {
  try {
    const list = await ShoppingList.findById(req.params.id);
    if (!list) return res.status(404).json({ success: false, message: 'List not found' });
    list.items.pull(req.params.itemId);
    await list.save();
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
