const {
  validateExpenseInput,
  MAX_TITLE_LENGTH,
  MAX_CATEGORY_LENGTH,
} = require('../src/utils/validation');

describe('validateExpenseInput', () => {
  test('accepts valid expense input, trims strings, and converts amount to paise', () => {
    const result = validateExpenseInput({
      title: '  Groceries  ',
      amount: 249.5,
      category: '  Food  ',
      date: '2024-02-29',
    });

    expect(result).toEqual({
      title: 'Groceries',
      amountPaise: 24950,
      category: 'Food',
      date: '2024-02-29',
    });
    expect(MAX_TITLE_LENGTH).toBe(100);
    expect(MAX_CATEGORY_LENGTH).toBe(50);
  });
});
