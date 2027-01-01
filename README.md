# Expense Tracker (MERN + Strict TDD)

A full-stack Expense Tracker built with plain JavaScript on the MERN stack using strict Test-Driven Development (`RED -> GREEN -> REFACTOR`) across feature branches.

## Stack

- **Server (`/server`)**: Node.js, Express 5, MongoDB with Mongoose.
  - Tests: Jest, Supertest, `mongodb-memory-server`.
- **Client (`/client`)**: React 19 with Vite.
  - Tests: Vitest, React Testing Library, `@testing-library/user-event`.

## Project Structure

```text
Expense Tracker/
├── client/
│   ├── src/
│   │   ├── api/expensesApi.js          # Centralized API module
│   │   ├── components/
│   │   │   ├── ExpenseForm.jsx         # Add / edit form
│   │   │   ├── ExpenseList.jsx         # List with loading, empty, edit, delete
│   │   │   └── MonthlySummary.jsx      # Month picker & per-category summary
│   │   ├── utils/format.js             # Rupee formatting helper
│   │   ├── App.jsx                     # Top-level state & layout
│   │   ├── index.css                   # Responsive styling
│   │   └── main.jsx                    # Entry point
│   ├── .env.example
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── controllers/expense.controller.js
│   │   ├── middleware/errorHandler.js
│   │   ├── models/expense.model.js     # Indexed date field, integer amountPaise
│   │   ├── routes/expense.routes.js
│   │   ├── services/expense.service.js
│   │   ├── utils/
│   │   │   ├── errors.js               # AppError
│   │   │   ├── money.js                # Pure rupee <-> paise conversion
│   │   │   ├── summary.js              # Pure total & monthly summary aggregation
│   │   │   └── validation.js           # Pure input, patch & month validators
│   │   ├── app.js                      # Exported Express app (no listen)
│   │   └── server.js                   # Env & DB bootstrap + app.listen
│   ├── tests/
│   │   ├── expenses.test.js            # Supertest + mongodb-memory-server
│   │   ├── money.test.js
│   │   ├── summary.test.js
│   │   └── validation.test.js
│   ├── .env.example
│   └── jest.config.js
└── docs/
    ├── coverage-client.svg
    └── coverage-server.svg
```

## Setup

### 1. Environment Variables

Copy the example files and fill in your MongoDB connection string (never commit `.env`):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

`server/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/expense-tracker
CLIENT_ORIGIN=http://localhost:5173
```

`client/.env.example`:

```env
VITE_API_BASE_URL=/api
```

### 2. Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

## Run Commands

Start the server and client in separate terminals:

```bash
# Server (development with nodemon)
cd server && npm run dev

# Server (production)
cd server && npm start

# Client (Vite dev server with /api proxy to localhost:5000)
cd client && npm run dev

# Client (production build)
cd client && npm run build
```

## Test Commands

Both packages enforce global **>= 90%** coverage for lines, branches, functions, and statements.

```bash
# Server tests & coverage
cd server && npm test
cd server && npm run test:coverage

# Client tests & coverage
cd client && npm test
cd client && npm run test:coverage
```

## API Reference

All monetary values in requests and responses are **rupees** (numbers with up to 2 decimal places). Invalid input, invalid IDs, and malformed JSON return `400`; missing resources return `404`. Errors always use `{ "error": "<message>" }` and never expose stack traces.

| Method | Endpoint | Success Status | Request / Query | Response Body | Error Statuses |
| ------ | -------- | -------------- | --------------- | ------------- | -------------- |
| `POST` | `/api/expenses` | `201` | `{ title, amount, category, date }` | `{ id, title, amount, category, date }` | `400`, `500` |
| `GET` | `/api/expenses` | `200` | — | `[{ id, title, amount, category, date }, ...]` | `500` |
| `PATCH` | `/api/expenses/:id` | `200` | Partial `{ title?, amount?, category?, date? }` (`id` / `_id` rejected) | `{ id, title, amount, category, date }` | `400`, `404`, `500` |
| `DELETE` | `/api/expenses/:id` | `204` | — | *(empty body)* | `400`, `404`, `500` |
| `GET` | `/api/expenses/total` | `200` | — | `{ total }` | `500` |
| `GET` | `/api/expenses/summary?month=YYYY-MM` | `200` | `month=YYYY-MM` | `{ month, total, count, byCategory }` | `400`, `500` |

## Design Decisions

- **Integer paise storage**: Input rupee amounts are strictly validated (`typeof === 'number'`, finite, `> 0`, at most 2 decimals including scientific notation, safe integer in paise), converted with `Math.round(amount * 100)` into `amountPaise`, summed only in integers, and converted back with `paise / 100` on output. This eliminates IEEE 754 floating-point drift (e.g., `0.1 + 0.2 === 0.3`).
- **Timezone-safe calendar dates**: Dates are stored as `YYYY-MM-DD` strings and validated using pure leap-year and days-in-month rules without constructing local/UTC `Date` objects, avoiding off-by-one-day timezone shifts.
- **Indexed `date` field**: The Mongoose schema indexes `date` (`index: true`), enabling efficient sorting (`date: -1`) and lexicographical month range queries (`$gte: "${month}-01"`, `$lte: "${month}-31"`).
- **Atomic partial edits**: `PATCH /api/expenses/:id` rejects empty updates and attempts to modify `id`/`_id`, validates all provided fields before querying, and updates atomically via `findByIdAndUpdate(..., { $set }, { new: true, runValidators: true })`.
- **Layered architecture & pure functions**: Server follows `routes -> controllers -> services -> model`. Money conversion, validation, and summary calculations live in pure utility modules with zero DB/HTTP coupling.
- **Testable app export**: `server/src/app.js` exports the Express app separately from `server/src/server.js`, so Supertest can exercise the full app against `mongodb-memory-server` without binding a port.
- **Single API module on the client**: All `fetch` calls live in `client/src/api/expensesApi.js` with uniform error parsing.

## Complexity Notes

Let $n$ be the total number of expenses, $m$ be the number of expenses in the queried month, and $c$ be the number of distinct categories in that month.

| Operation | Time Complexity | Space Complexity | Notes |
| --------- | --------------- | ---------------- | ----- |
| `toPaise` / `fromPaise` | $O(1)$ | $O(1)$ | Constant-time numeric/string check |
| `validateExpenseInput` / `Patch` / `Month` | $O(1)$ | $O(1)$ | Bounded text lengths (100 / 50 chars) |
| `POST /api/expenses` | $O(\log n)$ | $O(1)$ | Document insert + B-tree `date` index insert |
| `GET /api/expenses` | $O(n)$ | $O(n)$ | Index-ordered scan by `date` descending |
| `PATCH /api/expenses/:id` | $O(\log n)$ | $O(1)$ | `_id` lookup + atomic update |
| `DELETE /api/expenses/:id` | $O(\log n)$ | $O(1)$ | `_id` lookup + index entry removal |
| `GET /api/expenses/total` | $O(n)$ | $O(n)$ | Projects only `amountPaise`; summed in integers |
| `GET /api/expenses/summary` | $O(\log n + m)$ | $O(m + c)$ | Range scan via `date` index + hash map aggregation |

## Coverage Screenshots

### Server (`npm run test:coverage` — Jest)

![Server Coverage Report](docs/coverage-server.svg)

### Client (`npm run test:coverage` — Vitest + v8)

![Client Coverage Report](docs/coverage-client.svg)
