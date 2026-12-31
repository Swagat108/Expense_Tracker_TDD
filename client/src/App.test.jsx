import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import * as api from './api/expensesApi';

vi.mock('./api/expensesApi');

const sampleExpenses = [
  { id: '1', title: 'Groceries', amount: 250.5, category: 'Food', date: '2026-04-02' },
];

const sampleSummary = {
  month: '2026-04',
  total: 250.5,
  count: 1,
  byCategory: { Food: 250.5 },
};

describe('App', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    api.listExpenses.mockResolvedValue(sampleExpenses);
    api.getTotal.mockResolvedValue({ total: 250.5 });
    api.getMonthlySummary.mockResolvedValue(sampleSummary);
    api.createExpense.mockResolvedValue({
      id: '2',
      title: 'Tea',
      amount: 20,
      category: 'Food',
      date: '2026-04-03',
    });
    api.updateExpense.mockResolvedValue({
      id: '1',
      title: 'Fresh Groceries',
      amount: 250.5,
      category: 'Food',
      date: '2026-04-02',
    });
    api.deleteExpense.mockResolvedValue(undefined);
  });

  test('loads and displays expenses, total, and monthly summary', async () => {
    render(<App />);

    expect(screen.getByText(/loading expenses/i)).toBeInTheDocument();
    expect(await screen.findByText('Groceries')).toBeInTheDocument();
    expect(screen.getByTestId('overall-total')).toHaveTextContent('₹250.50');
    expect(screen.getByText('Food')).toBeInTheDocument();
  });

  test('adds an expense and refreshes total and summary', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Groceries');

    api.listExpenses.mockResolvedValueOnce([
      ...sampleExpenses,
      { id: '2', title: 'Tea', amount: 20, category: 'Food', date: '2026-04-03' },
    ]);
    api.getTotal.mockResolvedValueOnce({ total: 270.5 });
    api.getMonthlySummary.mockResolvedValueOnce({
      month: '2026-04',
      total: 270.5,
      count: 2,
      byCategory: { Food: 270.5 },
    });

    await user.type(screen.getByLabelText(/title/i), 'Tea');
    await user.type(screen.getByLabelText(/amount/i), '20');
    await user.type(screen.getByLabelText(/category/i), 'Food');
    await user.click(screen.getByRole('button', { name: /add expense/i }));

    expect(api.createExpense).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('Tea')).toBeInTheDocument();
    expect(screen.getByTestId('overall-total')).toHaveTextContent('₹270.50');
  });

  test('edits and cancels editing an expense, then saves changes', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Groceries');

    await user.click(screen.getByRole('button', { name: /edit/i }));
    expect(screen.getByRole('heading', { name: /edit expense/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(screen.getByRole('heading', { name: /add expense/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /edit/i }));
    await user.clear(screen.getByLabelText(/title/i));
    await user.type(screen.getByLabelText(/title/i), 'Fresh Groceries');
    api.listExpenses.mockResolvedValueOnce([
      { id: '1', title: 'Fresh Groceries', amount: 250.5, category: 'Food', date: '2026-04-02' },
    ]);
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(api.updateExpense).toHaveBeenCalledWith('1', {
      title: 'Fresh Groceries',
      amount: 250.5,
      category: 'Food',
      date: '2026-04-02',
    });
    expect(await screen.findByText('Fresh Groceries')).toBeInTheDocument();
  });

  test('deletes an expense and refreshes total and summary', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Groceries');

    api.listExpenses.mockResolvedValueOnce([]);
    api.getTotal.mockResolvedValueOnce({ total: 0 });
    api.getMonthlySummary.mockResolvedValueOnce({
      month: '2026-04',
      total: 0,
      count: 0,
      byCategory: {},
    });

    await user.click(screen.getByRole('button', { name: /delete/i }));

    expect(api.deleteExpense).toHaveBeenCalledWith('1');
    expect(await screen.findByText(/no expenses yet/i)).toBeInTheDocument();
    expect(screen.getByTestId('overall-total')).toHaveTextContent('₹0.00');
  });

  test('changes month and reloads monthly summary', async () => {
    render(<App />);
    await screen.findByText('Groceries');

    api.getMonthlySummary.mockResolvedValueOnce({
      month: '2026-05',
      total: 0,
      count: 0,
      byCategory: {},
    });

    const picker = screen.getByLabelText(/month/i);
    fireEvent.change(picker, { target: { value: '2026-05' } });

    expect(api.getMonthlySummary).toHaveBeenLastCalledWith('2026-05');
    expect(await screen.findByText(/no expenses for 2026-05/i)).toBeInTheDocument();
  });

  test('displays error banner when initial load, delete, or summary load fails', async () => {
    const user = userEvent.setup();
    api.listExpenses.mockRejectedValueOnce(new Error('Network down'));
    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Network down');

    api.listExpenses.mockResolvedValue(sampleExpenses);
    api.getTotal.mockResolvedValue({ total: 250.5 });
    api.getMonthlySummary.mockResolvedValue(sampleSummary);
    api.deleteExpense.mockRejectedValueOnce(new Error('Delete failed'));

    await user.click(screen.getByRole('button', { name: /retry/i }));
    await screen.findByText('Groceries');

    await user.click(screen.getByRole('button', { name: /delete/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Delete failed');

    api.getMonthlySummary.mockRejectedValueOnce(new Error('Summary failed'));
    fireEvent.change(screen.getByLabelText(/month/i), { target: { value: '2026-06' } });
    expect(await screen.findByRole('alert')).toHaveTextContent('Summary failed');
  });
});
