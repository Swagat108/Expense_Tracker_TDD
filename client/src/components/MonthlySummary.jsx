import { formatRupees } from '../utils/format';

export default function MonthlySummary({ month, summary, loading, onMonthChange }) {
  const categories = summary ? Object.entries(summary.byCategory) : [];

  return (
    <section className="card">
      <div className="summary-header">
        <h2>Monthly Summary</h2>
        <label className="month-picker">
          Month
          <input
            type="month"
            value={month}
            onChange={(e) => onMonthChange(e.target.value)}
          />
        </label>
      </div>

      {loading && <p className="muted">Loading summary...</p>}

      {!loading && summary && summary.count === 0 && (
        <p className="muted">No expenses for {month}.</p>
      )}

      {!loading && summary && summary.count > 0 && (
        <div className="summary-content">
          <div className="summary-stats">
            <div className="stat">
              <span className="stat-label">Total</span>
              <strong className="stat-value">{formatRupees(summary.total)}</strong>
            </div>
            <div className="stat">
              <span className="stat-label">Count</span>
              <strong className="stat-value">{summary.count}</strong>
            </div>
          </div>
          <ul className="category-list">
            {categories.map(([category, amount]) => (
              <li key={category} className="category-item">
                <span>{category}</span>
                <strong>{formatRupees(amount)}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
