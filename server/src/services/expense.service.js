const Expense = require('../models/expense.model');
const { fromPaise } = require('../utils/money');
const { validateExpenseInput } = require('../utils/validation');
const { AppError } = require('../utils/errors');

function toResponse(doc) {
  return {
    id: doc._id.toString(),
    title: doc.title,
    amount: fromPaise(doc.amountPaise),
    category: doc.category,
    date: doc.date,
  };
}

function validateOrThrow(fn, value) {
  try {
    return fn(value);
  } catch (err) {
    throw new AppError(400, err.message);
  }
}

async function createExpense(input) {
  const data = validateOrThrow(validateExpenseInput, input);
  const created = await Expense.create(data);
  return toResponse(created);
}

async function listExpenses() {
  const docs = await Expense.find({}).sort({ date: -1, createdAt: -1 }).lean();
  return docs.map(toResponse);
}

module.exports = {
  toResponse,
  validateOrThrow,
  createExpense,
  listExpenses,
};
