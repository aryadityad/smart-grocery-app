const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let app;
let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  // Import app after DB is connected
  app = require('../server');
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// ============================
// SHOPPING LIST INTEGRATION TESTS
// ============================
describe('Shopping List API', () => {
  describe('GET /api/shopping-list', () => {
    it('should return empty array when no lists exist', async () => {
      const res = await request(app).get('/api/shopping-list');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([]);
    });

    it('should return all shopping lists', async () => {
      await request(app).post('/api/shopping-list').send({ name: 'Weekly Shop', totalBudget: 500 });
      await request(app).post('/api/shopping-list').send({ name: 'Monthly Shop', totalBudget: 2000 });
      const res = await request(app).get('/api/shopping-list');
      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBe(2);
    });
  });

  describe('POST /api/shopping-list', () => {
    it('should create a new shopping list', async () => {
      const res = await request(app)
        .post('/api/shopping-list')
        .send({ name: 'Test List', totalBudget: 1000 });
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Test List');
      expect(res.body.data.totalBudget).toBe(1000);
    });

    it('should fail without a name', async () => {
      const res = await request(app).post('/api/shopping-list').send({ totalBudget: 500 });
      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/shopping-list/:id/items', () => {
    it('should add an item to a list', async () => {
      const listRes = await request(app).post('/api/shopping-list').send({ name: 'My List' });
      const listId = listRes.body.data._id;

      const res = await request(app)
        .post(`/api/shopping-list/${listId}/items`)
        .send({ name: 'Milk', category: 'Dairy', quantity: 2, unit: 'L', estimatedPrice: 60 });

      expect(res.statusCode).toBe(201);
      expect(res.body.data.items.length).toBe(1);
      expect(res.body.data.items[0].name).toBe('Milk');
    });

    it('should fail adding item with no name', async () => {
      const listRes = await request(app).post('/api/shopping-list').send({ name: 'My List' });
      const listId = listRes.body.data._id;
      const res = await request(app).post(`/api/shopping-list/${listId}/items`).send({ quantity: 2 });
      expect(res.statusCode).toBe(400);
    });
  });

  describe('PUT /api/shopping-list/:id/items/:itemId', () => {
    it('should toggle item as purchased', async () => {
      const listRes = await request(app).post('/api/shopping-list').send({ name: 'My List' });
      const listId = listRes.body.data._id;
      const itemRes = await request(app).post(`/api/shopping-list/${listId}/items`).send({ name: 'Eggs', quantity: 1 });
      const itemId = itemRes.body.data.items[0]._id;

      const res = await request(app)
        .put(`/api/shopping-list/${listId}/items/${itemId}`)
        .send({ isPurchased: true });

      expect(res.statusCode).toBe(200);
      const updatedItem = res.body.data.items.find(i => i._id === itemId);
      expect(updatedItem.isPurchased).toBe(true);
    });
  });

  describe('DELETE /api/shopping-list/:id', () => {
    it('should delete a list', async () => {
      const listRes = await request(app).post('/api/shopping-list').send({ name: 'Delete Me' });
      const listId = listRes.body.data._id;
      const delRes = await request(app).delete(`/api/shopping-list/${listId}`);
      expect(delRes.statusCode).toBe(200);
      const getRes = await request(app).get('/api/shopping-list');
      expect(getRes.body.data.length).toBe(0);
    });
  });
});

// ============================
// PANTRY INTEGRATION TESTS
// ============================
describe('Pantry API', () => {
  const tomorrow = new Date(Date.now() + 86400000).toISOString();
  const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString();
  const yesterday = new Date(Date.now() - 86400000).toISOString();

  describe('POST /api/pantry', () => {
    it('should add a pantry item', async () => {
      const res = await request(app).post('/api/pantry').send({
        name: 'Milk', category: 'Dairy', quantity: 2, unit: 'L', expiryDate: nextWeek
      });
      expect(res.statusCode).toBe(201);
      expect(res.body.data.name).toBe('Milk');
    });

    it('should fail without expiry date', async () => {
      const res = await request(app).post('/api/pantry').send({ name: 'Bread', quantity: 1 });
      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/pantry/alerts', () => {
    it('should return correct expiry counts', async () => {
      await request(app).post('/api/pantry').send({ name: 'Expired Item', quantity: 1, expiryDate: yesterday });
      await request(app).post('/api/pantry').send({ name: 'Critical Item', quantity: 1, expiryDate: tomorrow });
      await request(app).post('/api/pantry').send({ name: 'Good Item', quantity: 1, expiryDate: nextWeek });

      const res = await request(app).get('/api/pantry/alerts');
      expect(res.statusCode).toBe(200);
      expect(res.body.data.expired).toBe(1);
      expect(res.body.data.critical).toBe(1);
    });
  });

  describe('GET /api/pantry', () => {
    it('should filter by status=expiring', async () => {
      await request(app).post('/api/pantry').send({ name: 'Expiring', quantity: 1, expiryDate: tomorrow });
      await request(app).post('/api/pantry').send({ name: 'Good', quantity: 1, expiryDate: new Date(Date.now() + 30 * 86400000).toISOString() });

      const res = await request(app).get('/api/pantry?status=expiring');
      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].name).toBe('Expiring');
    });
  });
});

// ============================
// BUDGET INTEGRATION TESTS
// ============================
describe('Budget API', () => {
  describe('GET /api/budget', () => {
    it('should auto-create budget for current month if none exists', async () => {
      const res = await request(app).get('/api/budget');
      expect(res.statusCode).toBe(200);
      expect(res.body.data.totalBudget).toBe(0);
    });
  });

  describe('PUT /api/budget/set', () => {
    it('should set monthly budget', async () => {
      const res = await request(app).put('/api/budget/set').send({ totalBudget: 5000, month: 4, year: 2026 });
      expect(res.statusCode).toBe(200);
      expect(res.body.data.totalBudget).toBe(5000);
    });
  });

  describe('POST /api/budget/expense', () => {
    it('should add expense and update total', async () => {
      await request(app).put('/api/budget/set').send({ totalBudget: 5000, month: 4, year: 2026 });
      const res = await request(app).post('/api/budget/expense').send({
        description: 'Weekly groceries', amount: 1200, category: 'Fruits & Vegetables', month: 4, year: 2026
      });
      expect(res.statusCode).toBe(201);
      expect(res.body.data.totalSpent).toBe(1200);
      expect(res.body.data.remaining).toBe(3800);
    });
  });
});

// ============================
// PRICE COMPARISON INTEGRATION TESTS
// ============================
describe('Price Comparison API', () => {
  describe('POST /api/prices', () => {
    it('should add a price entry', async () => {
      const res = await request(app).post('/api/prices').send({
        itemName: 'Full Cream Milk', category: 'Dairy', store: 'DMart', price: 58, unit: 'L', quantity: 1
      });
      expect(res.statusCode).toBe(201);
      expect(res.body.data.normalizedName).toBe('full cream milk');
      expect(res.body.data.pricePerUnit).toBe(58);
    });
  });

  describe('GET /api/prices/compare', () => {
    it('should compare prices and return cheapest first', async () => {
      await request(app).post('/api/prices').send({ itemName: 'Milk', store: 'Big Bazaar', price: 72, unit: 'L', quantity: 1 });
      await request(app).post('/api/prices').send({ itemName: 'Milk', store: 'DMart', price: 58, unit: 'L', quantity: 1 });
      await request(app).post('/api/prices').send({ itemName: 'Milk', store: 'Reliance', price: 65, unit: 'L', quantity: 1 });

      const res = await request(app).get('/api/prices/compare?item=Milk');
      expect(res.statusCode).toBe(200);
      expect(res.body.data[0].store).toBe('DMart');   // cheapest first
      expect(res.body.cheapest.store).toBe('DMart');
    });

    it('should return 400 without item param', async () => {
      const res = await request(app).get('/api/prices/compare');
      expect(res.statusCode).toBe(400);
    });
  });
});

// ============================
// SUGGESTIONS INTEGRATION TEST
// ============================
describe('Suggestions API', () => {
  it('should return suggestions matching query', async () => {
    const res = await request(app).get('/api/suggestions?q=mil');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.some(s => s.name.toLowerCase().includes('mil'))).toBe(true);
  });

  it('should return top 10 suggestions when no query', async () => {
    const res = await request(app).get('/api/suggestions');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(10);
  });
});
