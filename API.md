# API Documentation – Rupee Planner System

The prototype is a client-side application with **no backend or REST API**. It does not call any
external APIs. The interfaces below are the internal JavaScript functions (in `src/app.js`) and
the browser APIs the project uses. If the project is extended with a server, the proposed REST
API at the end maps directly to the ER diagram in the report.

## Browser APIs used
| API | Purpose |
|---|---|
| `localStorage` (Web Storage API) | Persist income, expenses and budgets under key `rupeePlannerData` |
| `window.print()` | Preview / print / save the monthly summary |
| `Intl` via `toLocaleString("en-IN")` | Indian digit grouping for ₹ values |

## Internal module functions
| Function | Input | Output | Description |
|---|---|---|---|
| `toPaise(rupees)` | number/string | integer | Converts ₹ to paise for exact arithmetic |
| `formatINR(paise)` | integer | string | Formats as `₹45,000` |
| `validateTitle(text)` | string | `null` or error message | 2–80 characters |
| `validateAmount(value)` | string | `null` or error message | Numeric and > 0 |
| `validateDate(value)` | string | `null` or error message | Valid calendar date |
| `validateCategory(value)` | string | `null` or error message | Must be a defined budget category |
| `computeSummary()` | – | `{totalIncome, totalExpenses, balance, savingsRate, ...}` | Aggregates the selected month |
| `categoryStats(expenses)` | array | array | Per-category limit, spent, utilization %, status |
| `save()` / `load()` | – | – | Write/read state to Local Storage |

Formulas:
- Remaining Balance = Total Income − Total Expenses
- Category Utilization (%) = (Category Expense ÷ Category Budget) × 100
- Savings Rate (%) = Remaining Balance ÷ Total Income × 100

## Data model (state object)
```json
{
  "incomes":  [{ "id": "x1", "source": "Salary", "amount": 4500000, "date": "2026-11-01" }],
  "expenses": [{ "id": "x2", "description": "House Rent", "category": "Rent & Utilities", "amount": 1500000, "date": "2026-11-03" }],
  "budgets":  { "Rent & Utilities": 1600000 }
}
```
Amounts are in paise (₹1 = 100 paise).

## Proposed REST API (future enhancement, not implemented)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Authenticate user |
| GET / POST | `/api/incomes` | List / add income |
| GET / POST | `/api/budgets` | List / set category budget |
| GET / POST | `/api/expenses` | List / add expense |
| DELETE | `/api/expenses/{id}` | Delete an expense |
| GET | `/api/summary?month=2026-11` | Totals, balance, utilization |
