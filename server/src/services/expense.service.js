const Expense = require('../models/expense.model');
const { fromPaise } = require('../utils/money');
const { validateExpenseInput } = require('../utils/validation');

function toResponse(doc) {
  return {
    id: doc._id.toString(),
    title: doc.title,
    amount: fromPaise(doc.amountPaise),
    category: doc.category,
    date: doc.date,
  };
}

async function createExpense(input) {
  const data = validateExpenseInput(input);
  const created = await Expense.create(data);
  return toResponse(created);
}

module.exports = {
  toResponse,
  createExpense,
};
