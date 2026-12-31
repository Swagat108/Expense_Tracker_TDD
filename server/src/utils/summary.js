function calculateTotalPaise(expenses) {
  let total = 0;
  for (const expense of expenses) {
    total += expense.amountPaise;
  }
  return total;
}

module.exports = {
  calculateTotalPaise,
};
