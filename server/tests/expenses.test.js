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
});
