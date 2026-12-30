const { toPaise } = require('./money');

const MAX_TITLE_LENGTH = 100;
const MAX_CATEGORY_LENGTH = 50;
const DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year, month) {
  if (month === 2) {
    return isLeapYear(year) ? 29 : 28;
  }
  if (month === 4 || month === 6 || month === 9 || month === 11) {
    return 30;
  }
  return 31;
}

function validateTextField(value, fieldName, maxLength) {
  if (typeof value !== 'string') {
    throw new Error(`${fieldName} must be a non-empty string`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new Error(`${fieldName} is required`);
  }
  if (trimmed.length > maxLength) {
    throw new Error(`${fieldName} must be at most ${maxLength} characters`);
  }
  return trimmed;
}

function validateDate(value) {
  if (typeof value !== 'string') {
    throw new Error('date must be a YYYY-MM-DD string');
  }
  const match = DATE_REGEX.exec(value);
  if (!match) {
    throw new Error('date must be in YYYY-MM-DD format');
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    throw new Error('date must be a valid calendar date');
  }
  return value;
}

function isPlainObject(input) {
  return input !== null && typeof input === 'object' && !Array.isArray(input);
}

function validateExpenseInput(input) {
  if (!isPlainObject(input)) {
    throw new Error('Expense payload must be an object');
  }
  return {
    title: validateTextField(input.title, 'title', MAX_TITLE_LENGTH),
    amountPaise: toPaise(input.amount),
    category: validateTextField(input.category, 'category', MAX_CATEGORY_LENGTH),
    date: validateDate(input.date),
  };
}

function validateExpensePatch(input) {
  if (!isPlainObject(input)) {
    throw new Error('Expense patch payload must be an object');
  }
  if ('id' in input || '_id' in input) {
    throw new Error('id cannot be changed');
  }

  const update = {};
  if ('title' in input) {
    update.title = validateTextField(input.title, 'title', MAX_TITLE_LENGTH);
  }
  if ('category' in input) {
    update.category = validateTextField(input.category, 'category', MAX_CATEGORY_LENGTH);
  }
  if ('amount' in input) {
    update.amountPaise = toPaise(input.amount);
  }
  if ('date' in input) {
    update.date = validateDate(input.date);
  }

  if (Object.keys(update).length === 0) {
    throw new Error('At least one valid field must be provided');
  }
  return update;
}

function validateMonth(month) {
  if (typeof month !== 'string' || !MONTH_REGEX.test(month)) {
    throw new Error('month must be in YYYY-MM format');
  }
  return month;
}

module.exports = {
  MAX_TITLE_LENGTH,
  MAX_CATEGORY_LENGTH,
  validateExpenseInput,
  validateExpensePatch,
  validateMonth,
};
