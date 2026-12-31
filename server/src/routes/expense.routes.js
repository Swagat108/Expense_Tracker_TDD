const express = require('express');
const expenseController = require('../controllers/expense.controller');

const router = express.Router();

router.post('/', expenseController.createExpense);
router.get('/', expenseController.listExpenses);
router.patch('/:id', expenseController.updateExpense);
router.delete('/:id', expenseController.deleteExpense);

module.exports = router;
