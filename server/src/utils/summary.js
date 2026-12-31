const { fromPaise } = require('./money');

function calculateTotalPaise(expenses) {
  let total = 0;
  for (const expense of expenses) {
    total += expense.amountPaise;
  }
  return total;
}

function summarizeMonth(expenses, month) {
  const prefix = `${month}-`;
  let totalPaise = 0;
  let count = 0;
  const categoryPaise = {};

  for (const expense of expenses) {
    if (!expense.date.startsWith(prefix)) {
      continue;
    }
    totalPaise += expense.amountPaise;
    count += 1;
    categoryPaise[expense.category] = (categoryPaise[expense.category] || 0) + expense.amountPaise;
  }

  const byCategory = {};
  for (const [category, paise] of Object.entries(categoryPaise)) {
    byCategory[category] = fromPaise(paise);
  }

  return {
    month,
    total: fromPaise(totalPaise),
    count,
    byCategory,
  };
}

module.exports = {
  calculateTotalPaise,
  summarizeMonth,
};
