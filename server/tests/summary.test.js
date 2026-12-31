const { calculateTotalPaise, summarizeMonth } = require('../src/utils/summary');

describe('calculateTotalPaise', () => {
  test('sums amountPaise in integers and returns 0 for an empty list', () => {
    expect(calculateTotalPaise([])).toBe(0);
    expect(calculateTotalPaise([{ amountPaise: 10 }, { amountPaise: 20 }])).toBe(30);
    expect(
      calculateTotalPaise([
        { amountPaise: 1999 },
        { amountPaise: 5001 },
        { amountPaise: 1 },
      ])
    ).toBe(7001);
  });
});

describe('summarizeMonth', () => {
  test('returns zero total, zero count, and empty byCategory for an empty month', () => {
    expect(summarizeMonth([], '2026-05')).toEqual({
      month: '2026-05',
      total: 0,
      count: 0,
      byCategory: {},
    });
  });

  test('summarizes total, count, and per-category totals in paise for multiple categories and decimals', () => {
    const expenses = [
      { amountPaise: 10, category: 'Food', date: '2024-02-01' },
      { amountPaise: 20, category: 'Food', date: '2024-02-29' },
      { amountPaise: 1999, category: 'Travel', date: '2024-02-15' },
      { amountPaise: 1001, category: 'Travel', date: '2024-02-20' },
      { amountPaise: 50000, category: 'Other', date: '2025-02-10' },
      { amountPaise: 20000, category: 'Other', date: '2024-01-31' },
      { amountPaise: 30000, category: 'Other', date: '2024-03-01' },
    ];

    expect(summarizeMonth(expenses, '2024-02')).toEqual({
      month: '2024-02',
      total: 30.3,
      count: 4,
      byCategory: {
        Food: 0.3,
        Travel: 30,
      },
    });
  });
});
