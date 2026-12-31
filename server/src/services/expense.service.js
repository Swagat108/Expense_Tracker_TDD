const mongoose = require('mongoose');
const Expense = require('../models/expense.model');
const { fromPaise } = require('../utils/money');
const { calculateTotalPaise, summarizeMonth } = require('../utils/summary');
const {
  validateExpenseInput,
  validateExpensePatch,
  validateMonth,
} = require('../utils/validation');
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

function assertValidObjectId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'Invalid expense id');
  }
}

async function updateExpense(id, input) {
  assertValidObjectId(id);
  const update = validateOrThrow(validateExpensePatch, input);
  const updated = await Expense.findByIdAndUpdate(
    id,
    { $set: update },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) {
    throw new AppError(404, 'Expense not found');
  }
  return toResponse(updated);
}

async function deleteExpense(id) {
  assertValidObjectId(id);
  const deleted = await Expense.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new AppError(404, 'Expense not found');
  }
}

async function getTotal() {
  const docs = await Expense.find({}, { amountPaise: 1, _id: 0 }).lean();
  return { total: fromPaise(calculateTotalPaise(docs)) };
}

async function getMonthlySummary(month) {
  const validMonth = validateOrThrow(validateMonth, month);
  const docs = await Expense.find(
    { date: { $gte: `${validMonth}-01`, $lte: `${validMonth}-31` } },
    { amountPaise: 1, category: 1, date: 1, _id: 0 }
  ).lean();
  return summarizeMonth(docs, validMonth);
}

module.exports = {
  toResponse,
  validateOrThrow,
  assertValidObjectId,
  createExpense,
  listExpenses,
  updateExpense,
  deleteExpense,
  getTotal,
  getMonthlySummary,
};
