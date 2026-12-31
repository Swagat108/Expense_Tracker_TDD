import { useState, useEffect, useCallback } from 'react';
import {
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getTotal,
  getMonthlySummary,
} from './api/expensesApi';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import MonthlySummary from './components/MonthlySummary';
import { formatRupees } from './utils/format';

function currentMonthLocal() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [total, setTotal] = useState(0);
  const [month, setMonth] = useState(currentMonthLocal);
  const [summary, setSummary] = useState(null);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = useCallback(async (targetMonth) => {
    setLoading(true);
    setSummaryLoading(true);
    setError('');
    try {
      const [items, totalRes, summaryRes] = await Promise.all([
        listExpenses(),
        getTotal(),
        getMonthlySummary(targetMonth),
      ]);
      setExpenses(items);
      setTotal(totalRes.total);
      setSummary(summaryRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setSummaryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll(month);
    // Initial load only; month changes refresh summary separately
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleMonthChange(nextMonth) {
    setMonth(nextMonth);
    setSummaryLoading(true);
    setError('');
    try {
      const summaryRes = await getMonthlySummary(nextMonth);
      setSummary(summaryRes);
    } catch (err) {
      setError(err.message);
    } finally {
      setSummaryLoading(false);
    }
  }

  async function handleSubmit(payload) {
    if (editing) {
      await updateExpense(editing.id, payload);
      setEditing(null);
    } else {
      await createExpense(payload);
    }
    await loadAll(month);
  }

  async function handleDelete(id) {
    setError('');
    try {
      await deleteExpense(id);
      if (editing && editing.id === id) {
        setEditing(null);
      }
      await loadAll(month);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container">
      <header className="app-header">
        <div>
          <h1>Expense Tracker</h1>
          <p className="subtitle">Track spending accurately in rupees (stored in paise)</p>
        </div>
        <div className="total-card">
          <span className="stat-label">Total Expenses</span>
          <strong className="total-amount" data-testid="overall-total">
            {formatRupees(total)}
          </strong>
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button type="button" className="secondary" onClick={() => loadAll(month)}>
            Retry
          </button>
        </div>
      )}

      <div className="layout">
        <div className="column">
          <ExpenseForm
            initialExpense={editing}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
          <MonthlySummary
            month={month}
            summary={summary}
            loading={summaryLoading}
            onMonthChange={handleMonthChange}
          />
        </div>
        <div className="column">
          <ExpenseList
            expenses={expenses}
            loading={loading}
            onEdit={(expense) => setEditing(expense)}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </main>
  );
}
