function toPaise(amount) {
  return Math.round(amount * 100);
}

function fromPaise(paise) {
  return paise / 100;
}

module.exports = {
  toPaise,
  fromPaise,
};
