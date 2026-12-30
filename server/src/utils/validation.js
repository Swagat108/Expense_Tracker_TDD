const { toPaise } = require('./money');

const MAX_TITLE_LENGTH = 100;
const MAX_CATEGORY_LENGTH = 50;

function validateExpenseInput(input) {
  return {
    title: input.title.trim(),
    amountPaise: toPaise(input.amount),
    category: input.category.trim(),
    date: input.date,
  };
}

module.exports = {
  MAX_TITLE_LENGTH,
  MAX_CATEGORY_LENGTH,
  validateExpenseInput,
};
