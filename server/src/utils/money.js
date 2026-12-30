function hasAtMostTwoDecimals(amount) {
  const str = amount.toString().toLowerCase();
  if (str.includes('e')) {
    const [coeff, expStr] = str.split('e');
    const exp = Number(expStr);
    const fracLen = (coeff.split('.')[1] || '').length;
    return fracLen - exp <= 2;
  }
  const frac = str.split('.')[1];
  return !frac || frac.length <= 2;
}

function toPaise(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    throw new Error('Amount must be a positive finite number');
  }
  if (!hasAtMostTwoDecimals(amount)) {
    throw new Error('Amount must have at most 2 decimal places');
  }
  const paise = Math.round(amount * 100);
  if (!Number.isSafeInteger(paise)) {
    throw new Error('Amount exceeds safe integer range in paise');
  }
  return paise;
}

function fromPaise(paise) {
  return paise / 100;
}

module.exports = {
  toPaise,
  fromPaise,
};
