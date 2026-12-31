import { useState, useEffect } from 'react';

function todayLocal() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function ExpenseForm({ initialExpense = null, onSubmit, onCancel }) {
  const isEditing = Boolean(initialExpense);
  const [title, setTitle] = useState(initialExpense ? initialExpense.title : '');
  const [amount, setAmount] = useState(initialExpense ? String(initialExpense.amount) : '');
  const [category, setCategory] = useState(initialExpense ? initialExpense.category : '');
  const [date, setDate] = useState(initialExpense ? initialExpense.date : todayLocal());
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialExpense) {
      setTitle(initialExpense.title);
      setAmount(String(initialExpense.amount));
      setCategory(initialExpense.category);
      setDate(initialExpense.date);
    } else {
      setTitle('');
      setAmount('');
      setCategory('');
      setDate(todayLocal());
    }
    setError('');
  }, [initialExpense]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    const trimmedCategory = category.trim();
    if (!trimmedTitle || !trimmedCategory || !amount.trim() || !date) {
      setError('All fields are required.');
      return;
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a positive amount.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: trimmedTitle,
        amount: numericAmount,
        category: trimmedCategory,
        date,
      });
      if (!isEditing) {
        setTitle('');
        setAmount('');
        setCategory('');
        setDate(todayLocal());
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card expense-form" onSubmit={handleSubmit} noValidate>
      <h2>{isEditing ? 'Edit Expense' : 'Add Expense'}</h2>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
      <div className="form-grid">
        <label>
          Title
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Groceries"
          />
        </label>
        <label>
          Amount (₹)
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g. 249.50"
          />
        </label>
        <label>
          Category
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Food"
          />
        </label>
        <label>
          Date
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
      </div>
      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {isEditing ? 'Save Changes' : 'Add Expense'}
        </button>
        {isEditing && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
