const express = require('express');
const router = express.Router();
const PriceEntry = require('../models/PriceEntry');

// GET compare prices for an item
router.get('/compare', async (req, res) => {
  try {
    const { item } = req.query;
    if (!item) return res.status(400).json({ success: false, message: 'item query param required' });
    const normalized = item.toLowerCase().trim();
    const entries = await PriceEntry.find({
      normalizedName: { $regex: normalized, $options: 'i' }
    }).sort({ store: 1, recordedAt: -1 });

    // Latest price per store
    const storeMap = {};
    entries.forEach(e => {
      if (!storeMap[e.store]) storeMap[e.store] = e;
    });

    const comparison = Object.values(storeMap).sort((a, b) => a.pricePerUnit - b.pricePerUnit);
    res.json({ success: true, data: comparison, cheapest: comparison[0] || null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET all price entries
router.get('/', async (req, res) => {
  try {
    const entries = await PriceEntry.find().sort({ recordedAt: -1 });
    res.json({ success: true, data: entries });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET unique item names (for search suggestions)
router.get('/items', async (req, res) => {
  try {
    const names = await PriceEntry.distinct('itemName');
    res.json({ success: true, data: names });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST add price entry
router.post('/', async (req, res) => {
  try {
    const entry = new PriceEntry(req.body);
    await entry.save();
    res.status(201).json({ success: true, data: entry });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE price entry
router.delete('/:id', async (req, res) => {
  try {
    await PriceEntry.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Entry deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
