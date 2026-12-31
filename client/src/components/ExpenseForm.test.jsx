import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExpenseForm from './ExpenseForm';

describe('ExpenseForm', () => {
  test('submits a new expense with numeric amount and resets fields', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<ExpenseForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/title/i), '  Coffee  ');
    await user.type(screen.getByLabelText(/amount/i), '125.50');
    await user.type(screen.getByLabelText(/category/i), '  Food  ');
    const dateInput = screen.getByLabelText(/date/i);
    await user.clear(dateInput);
    await user.type(dateInput, '2026-04-10');

    await user.click(screen.getByRole('button', { name: /add expense/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Coffee',
      amount: 125.5,
      category: 'Food',
      date: '2026-04-10',
    });
    expect(screen.getByLabelText(/title/i)).toHaveValue('');
    expect(screen.getByLabelText(/amount/i)).toHaveValue(null);
  });

  test('shows validation error and skips submit for invalid amount or blank fields', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ExpenseForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: /add expense/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/all fields are required/i);
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/title/i), 'Lunch');
    await user.type(screen.getByLabelText(/amount/i), '0');
    await user.type(screen.getByLabelText(/category/i), 'Food');
    await user.click(screen.getByRole('button', { name: /add expense/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/positive amount/i);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('prefills fields when editing and supports cancel', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onCancel = vi.fn();
    const initial = {
      id: 'abc',
      title: 'Train Ticket',
      amount: 300,
      category: 'Travel',
      date: '2026-04-05',
    };

    render(
      <ExpenseForm
        initialExpense={initial}
        onSubmit={onSubmit}
        onCancel={onCancel}
      />
    );

    expect(screen.getByLabelText(/title/i)).toHaveValue('Train Ticket');
    expect(screen.getByLabelText(/amount/i)).toHaveValue(300);
    expect(screen.getByLabelText(/category/i)).toHaveValue('Travel');
    expect(screen.getByLabelText(/date/i)).toHaveValue('2026-04-05');

    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    await user.clear(screen.getByLabelText(/title/i));
    await user.type(screen.getByLabelText(/title/i), 'Express Train');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Express Train',
      amount: 300,
      category: 'Travel',
      date: '2026-04-05',
    });
  });

  test('displays submission error when onSubmit rejects', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(new Error('Server rejected amount'));

    render(<ExpenseForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/title/i), 'Snacks');
    await user.type(screen.getByLabelText(/amount/i), '50');
    await user.type(screen.getByLabelText(/category/i), 'Food');
    await user.click(screen.getByRole('button', { name: /add expense/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Server rejected amount');
  });
});
