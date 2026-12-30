const { toPaise, fromPaise } = require('../src/utils/money');

describe('money conversion', () => {
  test('converts valid rupee amounts to integer paise', () => {
    expect(toPaise(10)).toBe(1000);
    expect(toPaise(0.1)).toBe(10);
    expect(toPaise(19.99)).toBe(1999);
    expect(toPaise(123.45)).toBe(12345);
    expect(toPaise(0.01)).toBe(1);
  });

  test('converts integer paise to rupees', () => {
    expect(fromPaise(1000)).toBe(10);
    expect(fromPaise(10)).toBe(0.1);
    expect(fromPaise(1999)).toBe(19.99);
    expect(fromPaise(12345)).toBe(123.45);
    expect(fromPaise(1)).toBe(0.01);
    expect(fromPaise(0)).toBe(0);
  });

  test('rejects invalid rupee amounts', () => {
    const invalidValues = [
      0,
      -0.01,
      -100,
      '10',
      '19.99',
      null,
      undefined,
      true,
      {},
      NaN,
      Infinity,
      -Infinity,
      1.234,
      1.005,
      1e-7,
      90071992547410,
      Number.MAX_SAFE_INTEGER,
    ];

    for (const value of invalidValues) {
      expect(() => toPaise(value)).toThrow();
    }
  });
});
