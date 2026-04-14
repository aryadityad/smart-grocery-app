const express = require('express');
const router = express.Router();
const ShoppingList = require('../models/ShoppingList');

// Common grocery items for bootstrapping suggestions
const COMMON_ITEMS = [
  { name: 'Milk', category: 'Dairy' },
  { name: 'Eggs', category: 'Dairy' },
  { name: 'Bread', category: 'Bakery' },
  { name: 'Butter', category: 'Dairy' },
  { name: 'Cheese', category: 'Dairy' },
  { name: 'Yogurt', category: 'Dairy' },
  { name: 'Tomatoes', category: 'Fruits & Vegetables' },
  { name: 'Onions', category: 'Fruits & Vegetables' },
  { name: 'Potatoes', category: 'Fruits & Vegetables' },
  { name: 'Carrots', category: 'Fruits & Vegetables' },
  { name: 'Spinach', category: 'Fruits & Vegetables' },
  { name: 'Apples', category: 'Fruits & Vegetables' },
  { name: 'Bananas', category: 'Fruits & Vegetables' },
  { name: 'Oranges', category: 'Fruits & Vegetables' },
  { name: 'Chicken Breast', category: 'Meat & Seafood' },
  { name: 'Beef Mince', category: 'Meat & Seafood' },
  { name: 'Fish Fillet', category: 'Meat & Seafood' },
  { name: 'Rice', category: 'Other' },
  { name: 'Pasta', category: 'Other' },
  { name: 'Flour', category: 'Other' },
  { name: 'Sugar', category: 'Other' },
  { name: 'Salt', category: 'Other' },
  { name: 'Olive Oil', category: 'Other' },
  { name: 'Coffee', category: 'Beverages' },
  { name: 'Tea', category: 'Beverages' },
  { name: 'Orange Juice', category: 'Beverages' },
  { name: 'Water Bottles', category: 'Beverages' },
  { name: 'Chips', category: 'Snacks' },
  { name: 'Chocolate', category: 'Snacks' },
  { name: 'Biscuits', category: 'Snacks' },
  { name: 'Shampoo', category: 'Personal Care' },
  { name: 'Toothpaste', category: 'Personal Care' },
  { name: 'Dish Soap', category: 'Household' },
  { name: 'Laundry Detergent', category: 'Household' },
  { name: 'Toilet Paper', category: 'Household' },
];

// GET suggestions based on query + past purchases
router.get('/', async (req, res) => {
  try {
    const { q = '' } = req.query;
    const query = q.toLowerCase().trim();

    // Get frequently bought items from past lists
    const lists = await ShoppingList.find({}, 'items.name items.category');
    const frequencyMap = {};
    lists.forEach(list => {
      list.items.forEach(item => {
        const key = item.name.toLowerCase();
        frequencyMap[key] = frequencyMap[key] || { name: item.name, category: item.category, count: 0 };
        frequencyMap[key].count++;
      });
    });

    // Merge with common items
    const allItems = [...COMMON_ITEMS];
    Object.values(frequencyMap).forEach(item => {
      if (!allItems.find(i => i.name.toLowerCase() === item.name.toLowerCase())) {
        allItems.push(item);
      }
    });

    // Sort by frequency if available
    const sorted = allItems.sort((a, b) => {
      const aFreq = frequencyMap[a.name.toLowerCase()]?.count || 0;
      const bFreq = frequencyMap[b.name.toLowerCase()]?.count || 0;
      return bFreq - aFreq;
    });

    // Filter by query
    const filtered = query
      ? sorted.filter(i => i.name.toLowerCase().includes(query))
      : sorted.slice(0, 10);

    res.json({ success: true, data: filtered.slice(0, 10) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
