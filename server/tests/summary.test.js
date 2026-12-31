const { calculateTotalPaise } = require('../src/utils/summary');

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
