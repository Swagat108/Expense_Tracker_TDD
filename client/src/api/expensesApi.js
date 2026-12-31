const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

async function parseError(res) {
  try {
    const body = await res.json();
    if (body && body.error) {
      return body.error;
    }
  } catch {
    // Fall back to status-based message
  }
  return `Request failed (${res.status})`;
}

async function request(path, options) {
  const res = options
    ? await fetch(`${BASE_URL}${path}`, options)
    : await fetch(`${BASE_URL}${path}`);

  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  if (res.status === 204) {
    return undefined;
  }
  return res.json();
}

export function listExpenses() {
  return request('/expenses');
}

export function createExpense(payload) {
  return request('/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function updateExpense(id, patch) {
  return request(`/expenses/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
}

export function deleteExpense(id) {
  return request(`/expenses/${id}`, { method: 'DELETE' });
}

export function getTotal() {
  return request('/expenses/total');
}

export function getMonthlySummary(month) {
  return request(`/expenses/summary?month=${encodeURIComponent(month)}`);
}
