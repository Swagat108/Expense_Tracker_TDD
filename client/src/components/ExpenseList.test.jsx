import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExpenseList from './ExpenseList';

describe('ExpenseList', () => {
  test('shows loading state while expenses are loading', () => {
    render(
      <ExpenseList expenses={[]} loading onEdit={vi.fn()} onDelete={vi.fn()} />
    );

    expect(screen.getByText(/loading expenses/i)).toBeInTheDocument();
  });

  test('shows empty state when there are no expenses', () => {
    render(
      <ExpenseList expenses={[]} loading={false} onEdit={vi.fn()} onDelete={vi.fn()} />
    );

    expect(screen.getByText(/no expenses yet/i)).toBeInTheDocument();
  });

  test('renders expenses in rupees and triggers edit and delete handlers', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const expenses = [
      { id: '1', title: 'Groceries', amount: 249.5, category: 'Food', date: '2026-04-02' },
      { id: '2', title: 'Metro', amount: 40, category: 'Travel', date: '2026-04-01' },
    ];

    render(
      <ExpenseList
        expenses={expenses}
        loading={false}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );

    expect(screen.getByText('Groceries')).toBeInTheDocument();
    expect(screen.getByText('₹249.50')).toBeInTheDocument();
    expect(screen.getByText('₹40.00')).toBeInTheDocument();

    const editButtons = screen.getAllByRole('button', { name: /edit/i });
    const deleteButtons = screen.getAllByRole('button', { name: /delete/i });

    await user.click(editButtons[0]);
    expect(onEdit).toHaveBeenCalledWith(expenses[0]);

    await user.click(deleteButtons[1]);
    expect(onDelete).toHaveBeenCalledWith('2');
  });
});
