const expenseService = require('../services/expense.service');

async function createExpense(req, res) {
  const expense = await expenseService.createExpense(req.body);
  res.status(201).json(expense);
}

async function listExpenses(_req, res) {
  const expenses = await expenseService.listExpenses();
  res.status(200).json(expenses);
}

async function updateExpense(req, res) {
  const expense = await expenseService.updateExpense(req.params.id, req.body);
  res.status(200).json(expense);
}

async function deleteExpense(req, res) {
  await expenseService.deleteExpense(req.params.id);
  res.status(204).send();
}

async function getTotal(_req, res) {
  const result = await expenseService.getTotal();
  res.status(200).json(result);
}

async function getMonthlySummary(req, res) {
  const summary = await expenseService.getMonthlySummary(req.query.month);
  res.status(200).json(summary);
}

module.exports = {
  createExpense,
  listExpenses,
  updateExpense,
  deleteExpense,
  getTotal,
  getMonthlySummary,
};
