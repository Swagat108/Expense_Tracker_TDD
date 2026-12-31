const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Expense = require('../src/models/expense.model');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  await Expense.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('POST /api/expenses', () => {
  test('creates an expense, stores integer amountPaise, and returns 201 with rupee amount', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({
        title: '  Metro Card  ',
        amount: 199.99,
        category: '  Transport  ',
        date: '2026-03-15',
      });

    expect(res.status).toBe(201);
    expect(typeof res.body.id).toBe('string');
    expect(res.body).toEqual({
      id: res.body.id,
      title: 'Metro Card',
      amount: 199.99,
      category: 'Transport',
      date: '2026-03-15',
    });

    const saved = await Expense.findById(res.body.id).lean();
    expect(saved.amountPaise).toBe(19999);
    expect(saved.date).toBe('2026-03-15');

    const indexes = Expense.schema.indexes();
    const hasDateIndex = indexes.some(([fields]) => fields.date === 1);
    expect(hasDateIndex).toBe(true);
  });

  test('returns 400 with consistent error body for invalid input and never exposes stack', async () => {
    const invalidPayloads = [
      { title: '', amount: 100, category: 'Food', date: '2026-03-15' },
      { title: 'Lunch', amount: 0, category: 'Food', date: '2026-03-15' },
      { title: 'Lunch', amount: -50, category: 'Food', date: '2026-03-15' },
      { title: 'Lunch', amount: '50', category: 'Food', date: '2026-03-15' },
      { title: 'Lunch', amount: 10.123, category: 'Food', date: '2026-03-15' },
      { title: 'Lunch', amount: 50, category: '   ', date: '2026-03-15' },
      { title: 'Lunch', amount: 50, category: 'Food', date: '2025-02-29' },
    ];

    for (const payload of invalidPayloads) {
      const res = await request(app).post('/api/expenses').send(payload);
      expect(res.status).toBe(400);
      expect(typeof res.body.error).toBe('string');
      expect(res.body.stack).toBeUndefined();
    }
  });

  test('returns 400 with consistent error body for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .set('Content-Type', 'application/json')
      .send('{"title": "broken"');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid JSON payload' });
    expect(res.body.stack).toBeUndefined();
  });

  test('returns 500 without stack trace on unexpected server error', async () => {
    const spy = jest.spyOn(Expense, 'create').mockRejectedValueOnce(new Error('DB failure'));

    const res = await request(app).post('/api/expenses').send({
      title: 'Tea',
      amount: 20,
      category: 'Food',
      date: '2026-03-15',
    });

    spy.mockRestore();
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Internal server error' });
    expect(res.body.stack).toBeUndefined();
  });
});

describe('unknown routes', () => {
  test('returns 404 with consistent error body', async () => {
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Route not found' });
    expect(res.body.stack).toBeUndefined();
  });
});

describe('GET /api/expenses', () => {
  test('returns 200 with an empty array when no expenses exist', async () => {
    const res = await request(app).get('/api/expenses');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('returns 200 with expenses sorted by date descending and amounts in rupees', async () => {
    await request(app).post('/api/expenses').send({
      title: 'Old Expense',
      amount: 100.5,
      category: 'Food',
      date: '2026-01-10',
    });
    await request(app).post('/api/expenses').send({
      title: 'Latest Expense',
      amount: 250.25,
      category: 'Travel',
      date: '2026-03-20',
    });

    const res = await request(app).get('/api/expenses');

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
    expect(res.body[0].title).toBe('Latest Expense');
    expect(res.body[0].amount).toBe(250.25);
    expect(res.body[0].date).toBe('2026-03-20');
    expect(res.body[1].title).toBe('Old Expense');
    expect(res.body[1].amount).toBe(100.5);
    expect(res.body[1].date).toBe('2026-01-10');
  });
});

describe('PATCH /api/expenses/:id', () => {
  test('partially updates an expense atomically and returns 200 with rupee amount', async () => {
    const created = await request(app).post('/api/expenses').send({
      title: 'Lunch',
      amount: 150,
      category: 'Food',
      date: '2026-04-01',
    });

    const res = await request(app)
      .patch(`/api/expenses/${created.body.id}`)
      .send({
        title: '  Team Lunch  ',
        amount: 325.75,
      });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: created.body.id,
      title: 'Team Lunch',
      amount: 325.75,
      category: 'Food',
      date: '2026-04-01',
    });

    const saved = await Expense.findById(created.body.id).lean();
    expect(saved.amountPaise).toBe(32575);
    expect(saved.category).toBe('Food');
    expect(saved.date).toBe('2026-04-01');
  });

  test('returns 400 for invalid expense id', async () => {
    const res = await request(app)
      .patch('/api/expenses/not-a-valid-id')
      .send({ title: 'Updated' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid expense id' });
  });

  test('returns 404 when expense to update does not exist', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .patch(`/api/expenses/${missingId}`)
      .send({ title: 'Updated' });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Expense not found' });
  });

  test('returns 400 and leaves document unchanged when patch attempts to change id or has invalid field', async () => {
    const created = await request(app).post('/api/expenses').send({
      title: 'Original',
      amount: 100,
      category: 'Food',
      date: '2026-04-01',
    });

    const invalidPatches = [
      { id: new mongoose.Types.ObjectId().toString() },
      { _id: new mongoose.Types.ObjectId().toString() },
      { title: 'New Title', amount: -10 },
      {},
    ];

    for (const patch of invalidPatches) {
      const res = await request(app)
        .patch(`/api/expenses/${created.body.id}`)
        .send(patch);

      expect(res.status).toBe(400);
      expect(typeof res.body.error).toBe('string');
    }

    const saved = await Expense.findById(created.body.id).lean();
    expect(saved.title).toBe('Original');
    expect(saved.amountPaise).toBe(10000);
  });
});

describe('DELETE /api/expenses/:id', () => {
  test('deletes an existing expense and returns 204 with empty body', async () => {
    const created = await request(app).post('/api/expenses').send({
      title: 'Coffee',
      amount: 80,
      category: 'Food',
      date: '2026-04-02',
    });

    const res = await request(app).delete(`/api/expenses/${created.body.id}`);

    expect(res.status).toBe(204);
    expect(res.text).toBe('');

    const deleted = await Expense.findById(created.body.id).lean();
    expect(deleted).toBeNull();
  });

  test('returns 400 for invalid expense id', async () => {
    const res = await request(app).delete('/api/expenses/invalid-id');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid expense id' });
  });

  test('returns 404 when expense to delete does not exist', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).delete(`/api/expenses/${missingId}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Expense not found' });
  });
});

describe('GET /api/expenses/total', () => {
  test('returns 200 with total 0 when no expenses exist', async () => {
    const res = await request(app).get('/api/expenses/total');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ total: 0 });
  });

  test('sums decimal amounts in paise accurately and returns 200', async () => {
    await request(app).post('/api/expenses').send({
      title: 'Item A',
      amount: 0.1,
      category: 'Misc',
      date: '2026-04-01',
    });
    await request(app).post('/api/expenses').send({
      title: 'Item B',
      amount: 0.2,
      category: 'Misc',
      date: '2026-04-02',
    });
    await request(app).post('/api/expenses').send({
      title: 'Lunch',
      amount: 149.7,
      category: 'Food',
      date: '2026-04-03',
    });

    const res = await request(app).get('/api/expenses/total');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ total: 150 });
  });
});

describe('GET /api/expenses/summary', () => {
  test('returns empty summary for a month with no expenses', async () => {
    const res = await request(app).get('/api/expenses/summary?month=2026-05');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      month: '2026-05',
      total: 0,
      count: 0,
      byCategory: {},
    });
  });

  test('covers first/last day, leap day, different years, multiple categories, and decimal amounts', async () => {
    const entries = [
      { title: 'Prev Month End', amount: 100, category: 'Food', date: '2024-01-31' },
      { title: 'First Day', amount: 0.1, category: 'Food', date: '2024-02-01' },
      { title: 'Mid Month', amount: 19.99, category: 'Travel', date: '2024-02-15' },
      { title: 'Second Travel', amount: 10.01, category: 'Travel', date: '2024-02-20' },
      { title: 'Leap Day', amount: 0.2, category: 'Food', date: '2024-02-29' },
      { title: 'Next Month Start', amount: 200, category: 'Food', date: '2024-03-01' },
      { title: 'Different Year', amount: 500, category: 'Food', date: '2025-02-14' },
    ];

    for (const entry of entries) {
      await request(app).post('/api/expenses').send(entry);
    }

    const feb2024 = await request(app).get('/api/expenses/summary?month=2024-02');
    expect(feb2024.status).toBe(200);
    expect(feb2024.body).toEqual({
      month: '2024-02',
      total: 30.3,
      count: 4,
      byCategory: {
        Food: 0.3,
        Travel: 30,
      },
    });

    const feb2025 = await request(app).get('/api/expenses/summary?month=2025-02');
    expect(feb2025.status).toBe(200);
    expect(feb2025.body).toEqual({
      month: '2025-02',
      total: 500,
      count: 1,
      byCategory: {
        Food: 500,
      },
    });
  });

  test('returns 400 with consistent error body for missing or invalid month', async () => {
    const urls = [
      '/api/expenses/summary',
      '/api/expenses/summary?month=',
      '/api/expenses/summary?month=2026-00',
      '/api/expenses/summary?month=2026-13',
      '/api/expenses/summary?month=2026-1',
      '/api/expenses/summary?month=2026-01-01',
    ];

    for (const url of urls) {
      const res = await request(app).get(url);
      expect(res.status).toBe(400);
      expect(typeof res.body.error).toBe('string');
      expect(res.body.stack).toBeUndefined();
    }
  });
});
