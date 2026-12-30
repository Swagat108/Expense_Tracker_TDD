const express = require('express');
const expenseController = require('../controllers/expense.controller');

const router = express.Router();

router.post('/', expenseController.createExpense);

module.exports = router;
