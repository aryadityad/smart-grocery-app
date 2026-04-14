const express = require('express');
const router = express.Router();
const PantryItem = require('../models/PantryItem');

// GET all pantry items
router.get('/', async (req, res) => {
  try {
    const { status, category } = req.query;
    let items = await PantryItem.find({ isConsumed: false }).sort({ expiryDate: 1 });

    if (category) items = items.filter(i => i.category === category);

    if (status === 'expiring') {
      items = items.filter(i => i.daysUntilExpiry <= 7 && i.daysUntilExpiry >= 0);
    } else if (status === 'expired') {
      items = items.filter(i => i.daysUntilExpiry < 0);
    }

    res.json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET expiry alerts summary
router.get('/alerts', async (req, res) => {
  try {
    const items = await PantryItem.find({ isConsumed: false });
    const expired = items.filter(i => i.daysUntilExpiry < 0);
    const critical = items.filter(i => i.daysUntilExpiry >= 0 && i.daysUntilExpiry <= 3);
    const warning = items.filter(i => i.daysUntilExpiry > 3 && i.daysUntilExpiry <= 7);
    res.json({
      success: true,
      data: {
        expired: expired.length,
        critical: critical.length,
        warning: warning.length,
        items: { expired, critical, warning }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET single item
router.get('/:id', async (req, res) => {
  try {
    const item = await PantryItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST add pantry item
router.post('/', async (req, res) => {
  try {
    const item = new PantryItem(req.body);
    await item.save();
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT update item
router.put('/:id', async (req, res) => {
  try {
    const item = await PantryItem.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE item
router.delete('/:id', async (req, res) => {
  try {
    const item = await PantryItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
