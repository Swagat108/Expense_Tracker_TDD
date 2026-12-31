import { describe, test, expect, vi, beforeEach } from 'vitest';
import {
  listExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getTotal,
  getMonthlySummary,
} from './expensesApi';

function mockJsonResponse(data, { ok = true, status = 200 } = {}) {
  return Promise.resolve({
    ok,
    status,
    json: () => Promise.resolve(data),
  });
}

describe('expensesApi', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  test('lists expenses from GET /api/expenses', async () => {
    const items = [{ id: '1', title: 'Tea', amount: 20, category: 'Food', date: '2026-04-01' }];
    global.fetch.mockReturnValueOnce(mockJsonResponse(items));

    const result = await listExpenses();
    expect(global.fetch).toHaveBeenCalledWith('/api/expenses');
    expect(result).toEqual(items);
  });

  test('creates an expense via POST /api/expenses', async () => {
    const payload = { title: 'Bus', amount: 50.5, category: 'Travel', date: '2026-04-02' };
    const created = { id: '2', ...payload };
    global.fetch.mockReturnValueOnce(mockJsonResponse(created, { status: 201 }));

    const result = await createExpense(payload);
    expect(global.fetch).toHaveBeenCalledWith('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    expect(result).toEqual(created);
  });

  test('updates an expense via PATCH /api/expenses/:id', async () => {
    const patch = { title: 'Metro' };
    const updated = { id: '2', title: 'Metro', amount: 50.5, category: 'Travel', date: '2026-04-02' };
    global.fetch.mockReturnValueOnce(mockJsonResponse(updated));

    const result = await updateExpense('2', patch);
    expect(global.fetch).toHaveBeenCalledWith('/api/expenses/2', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    expect(result).toEqual(updated);
  });

  test('deletes an expense via DELETE /api/expenses/:id', async () => {
    global.fetch.mockReturnValueOnce(Promise.resolve({ ok: true, status: 204 }));

    await deleteExpense('2');
    expect(global.fetch).toHaveBeenCalledWith('/api/expenses/2', { method: 'DELETE' });
  });

  test('fetches total and monthly summary', async () => {
    global.fetch.mockReturnValueOnce(mockJsonResponse({ total: 150.25 }));
    expect(await getTotal()).toEqual({ total: 150.25 });
    expect(global.fetch).toHaveBeenLastCalledWith('/api/expenses/total');

    const summary = { month: '2026-04', total: 150.25, count: 2, byCategory: { Food: 150.25 } };
    global.fetch.mockReturnValueOnce(mockJsonResponse(summary));
    expect(await getMonthlySummary('2026-04')).toEqual(summary);
    expect(global.fetch).toHaveBeenLastCalledWith('/api/expenses/summary?month=2026-04');
  });

  test('throws server error message or fallback when request fails', async () => {
    global.fetch.mockReturnValueOnce(
      mockJsonResponse({ error: 'Invalid expense id' }, { ok: false, status: 400 })
    );
    await expect(deleteExpense('bad')).rejects.toThrow('Invalid expense id');

    global.fetch.mockReturnValueOnce(
      Promise.resolve({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error('No JSON')),
      })
    );
    await expect(listExpenses()).rejects.toThrow('Request failed (500)');
  });
});
