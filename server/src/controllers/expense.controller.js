const expenseService = require('../services/expense.service');

async function createExpense(req, res) {
  const expense = await expenseService.createExpense(req.body);
  res.status(201).json(expense);
}

async function listExpenses(_req, res) {
  const expenses = await expenseService.listExpenses();
  res.status(200).json(expenses);
}

module.exports = {
  createExpense,
  listExpenses,
};
