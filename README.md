# Rupee Planner System

Software Engineering – Activity Based Learning (PBL) project, II Year B.Tech I Sem (2026-27),
Department of CSE, Vasireddy Venkatadri International Technological University (VVITU).

A browser-based personal finance planner in Indian Rupees (₹). Record income, set category
budgets, log expenses, and see total spend, remaining balance, savings rate and budget
utilization instantly. Data stays in your browser (Local Storage).

## Team
| Regd. No | Name |
|---|---|
| 2025DAMBT10039 | A. Jaya Teja Reddy |
| 2025DAMBT10067 | A. Jaya Praveen Teja |
| 2025DAMBT10053 | A. Raja Vigneshwara Reddy |
| 2025DAMBT10059 | A. Chennakesava |
| 2025DAMBT10065 | A. Mohan Krishna |

Supervisor: Dr. T. Kameshwar Rao, Professor

## Features
- Income, expense and category-budget forms with validation (required fields, positive ₹ amounts, valid dates)
- Automatic totals, remaining balance, savings rate, category utilization (Within budget / Near limit / Over budget)
- Month filter, delete entries, reset all, print / save summary
- Amounts stored in paise (integers) to avoid rounding drift
- Responsive layout, print-friendly styles

## Repository structure
```
rupee-planner-system/
├── README.md
├── docs/
│   ├── Rupee_Planner_System_Report.pdf
│   └── Rupee_Planner_System_PPT.pptx
├── src/
│   ├── index.html
│   ├── style.css
│   └── app.js
└── API.md
```

## Run locally
Open `src/index.html` in any modern browser. No installation or server required.

## Deploy (GitHub Pages)
Settings → Pages → Deploy from branch → `main` → folder `/src` (or move the three source files to the repo root).

## Tech stack
HTML5, CSS3, JavaScript (ES6), Local Storage, VS Code, Git/GitHub.

## Future enhancements
Authentication, cloud backup, UPI/bank CSV import, charts, recurring bill reminders, PWA and PDF export.
