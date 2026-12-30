const {
  validateExpenseInput,
  validateExpensePatch,
  validateMonth,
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

  test('rejects non-object input', () => {
    for (const bad of [null, undefined, 'str', 42, []]) {
      expect(() => validateExpenseInput(bad)).toThrow();
    }
  });

  test('rejects invalid title values', () => {
    const base = { amount: 50, category: 'Food', date: '2026-01-15' };
    for (const title of [undefined, null, 123, '', '   ', 'a'.repeat(MAX_TITLE_LENGTH + 1)]) {
      expect(() => validateExpenseInput({ ...base, title })).toThrow();
    }
  });

  test('rejects invalid category values', () => {
    const base = { title: 'Lunch', amount: 50, date: '2026-01-15' };
    for (const category of [undefined, null, 123, '', '   ', 'a'.repeat(MAX_CATEGORY_LENGTH + 1)]) {
      expect(() => validateExpenseInput({ ...base, category })).toThrow();
    }
  });

  test('rejects invalid or non-existent calendar dates', () => {
    const base = { title: 'Lunch', amount: 50, category: 'Food' };
    const badDates = [
      undefined,
      null,
      20260115,
      '',
      '2026-1-5',
      '15-01-2026',
      '2026-01-15T00:00:00Z',
      '2026-00-10',
      '2026-13-01',
      '2026-01-00',
      '2026-01-32',
      '2023-02-29',
      '2024-04-31',
      '1900-02-29',
    ];
    for (const date of badDates) {
      expect(() => validateExpenseInput({ ...base, date })).toThrow();
    }
  });

  test('accepts valid leap day on century leap year', () => {
    const result = validateExpenseInput({
      title: 'Leap gift',
      amount: 100,
      category: 'Misc',
      date: '2000-02-29',
    });
    expect(result.date).toBe('2000-02-29');
  });
});

describe('validateExpensePatch', () => {
  test('validates partial update fields and converts amount to paise', () => {
    expect(validateExpensePatch({ title: '  Coffee  ' })).toEqual({ title: 'Coffee' });
    expect(validateExpensePatch({ amount: 12.75 })).toEqual({ amountPaise: 1275 });
    expect(validateExpensePatch({ category: '  Snacks  ', date: '2026-06-30' })).toEqual({
      category: 'Snacks',
      date: '2026-06-30',
    });
  });

  test('rejects non-object, empty, or id-changing patch payloads', () => {
    for (const bad of [null, undefined, 'str', [], {}, { unknown: 1 }, { id: 'abc' }, { _id: 'abc' }]) {
      expect(() => validateExpensePatch(bad)).toThrow();
    }
  });

  test('rejects invalid values in provided patch fields', () => {
    for (const bad of [{ title: '   ' }, { category: '' }, { amount: -5 }, { date: '2025-02-29' }]) {
      expect(() => validateExpensePatch(bad)).toThrow();
    }
  });
});

describe('validateMonth', () => {
  test('accepts valid YYYY-MM strings', () => {
    expect(validateMonth('2026-01')).toBe('2026-01');
    expect(validateMonth('2024-02')).toBe('2024-02');
    expect(validateMonth('2026-12')).toBe('2026-12');
  });

  test('rejects invalid month strings and non-strings', () => {
    const badMonths = [
      undefined,
      null,
      202601,
      '',
      '2026-00',
      '2026-13',
      '2026-1',
      '2026-01-01',
      '01-2026',
      ' 2026-01',
      '2026-01 ',
      'abcd-ef',
    ];
    for (const month of badMonths) {
      expect(() => validateMonth(month)).toThrow();
    }
  });
});
