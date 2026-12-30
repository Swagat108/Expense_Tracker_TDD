const expenseService = require('../services/expense.service');

async function createExpense(req, res) {
  const expense = await expenseService.createExpense(req.body);
  res.status(201).json(expense);
}

module.exports = {
  createExpense,
};
