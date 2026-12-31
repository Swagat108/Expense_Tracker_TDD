import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import MonthlySummary from './MonthlySummary';

describe('MonthlySummary', () => {
  test('renders month picker, total, count, and per-category breakdown', () => {
    const onMonthChange = vi.fn();
    const summary = {
      month: '2026-04',
      total: 350.75,
      count: 3,
      byCategory: {
        Food: 200.5,
        Travel: 150.25,
      },
    };

    render(
      <MonthlySummary
        month="2026-04"
        summary={summary}
        loading={false}
        onMonthChange={onMonthChange}
      />
    );

    const picker = screen.getByLabelText(/month/i);
    expect(picker).toHaveValue('2026-04');
    expect(screen.getByText('₹350.75')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('₹200.50')).toBeInTheDocument();
    expect(screen.getByText('Travel')).toBeInTheDocument();
    expect(screen.getByText('₹150.25')).toBeInTheDocument();

    fireEvent.change(picker, { target: { value: '2026-05' } });
    expect(onMonthChange).toHaveBeenCalledWith('2026-05');
  });

  test('shows loading and empty states for the selected month', () => {
    const { rerender } = render(
      <MonthlySummary
        month="2026-04"
        summary={null}
        loading
        onMonthChange={vi.fn()}
      />
    );
    expect(screen.getByText(/loading summary/i)).toBeInTheDocument();

    rerender(
      <MonthlySummary
        month="2026-04"
        summary={{ month: '2026-04', total: 0, count: 0, byCategory: {} }}
        loading={false}
        onMonthChange={vi.fn()}
      />
    );
    expect(screen.getByText(/no expenses for 2026-04/i)).toBeInTheDocument();
  });
});
