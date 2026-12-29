const { toPaise } = require('../src/utils/money');

describe('money conversion', () => {
  test('converts valid rupee amounts to integer paise', () => {
    expect(toPaise(10)).toBe(1000);
    expect(toPaise(0.1)).toBe(10);
    expect(toPaise(19.99)).toBe(1999);
    expect(toPaise(123.45)).toBe(12345);
    expect(toPaise(0.01)).toBe(1);
  });
});
