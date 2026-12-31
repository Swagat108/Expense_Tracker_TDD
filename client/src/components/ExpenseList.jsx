import { formatRupees } from '../utils/format';

export default function ExpenseList({ expenses, loading, onEdit, onDelete }) {
  if (loading) {
    return (
      <section className="card">
        <h2>Expenses</h2>
        <p className="muted">Loading expenses...</p>
      </section>
    );
  }

  if (expenses.length === 0) {
    return (
      <section className="card">
        <h2>Expenses</h2>
        <p className="muted">No expenses yet. Add your first expense above.</p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Expenses</h2>
      <ul className="expense-list">
        {expenses.map((expense) => (
          <li key={expense.id} className="expense-item">
            <div className="expense-info">
              <strong>{expense.title}</strong>
              <span className="meta">
                {expense.category} &middot; {expense.date}
              </span>
            </div>
            <div className="expense-right">
              <span className="amount">{formatRupees(expense.amount)}</span>
              <button
                type="button"
                className="secondary"
                onClick={() => onEdit(expense)}
              >
                Edit
              </button>
              <button
                type="button"
                className="danger"
                onClick={() => onDelete(expense.id)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
