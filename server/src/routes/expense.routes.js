const express = require('express');
const expenseController = require('../controllers/expense.controller');

const router = express.Router();

router.post('/', expenseController.createExpense);
router.get('/', expenseController.listExpenses);
router.get('/total', expenseController.getTotal);
router.get('/summary', expenseController.getMonthlySummary);
router.patch('/:id', expenseController.updateExpense);
router.delete('/:id', expenseController.deleteExpense);

module.exports = router;
