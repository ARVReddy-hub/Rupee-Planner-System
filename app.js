const STORAGE_KEY = "rupeePlannerData";

const DEFAULT_CATEGORIES = [
  "Rent & Utilities",
  "Groceries & Food",
  "Transport & Misc"
];

let state = {
  incomes: [],
  expenses: [],
  budgets: {}
};

// --- Currency Helpers (Paise integer arithmetic to avoid floating-point drift) ---

function toPaise(rupees) {
  const num = Number(rupees);
  if (!Number.isFinite(num)) return NaN;
  return Math.round(num * 100);
}

function formatINR(paise) {
  const isNegative = paise < 0;
  const absPaise = Math.abs(paise);
  const rupees = absPaise / 100;
  const formatted = rupees.toLocaleString("en-IN", {
    minimumFractionDigits: absPaise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  });
  return `${isNegative ? "-" : ""}₹${formatted}`;
}

// --- Validation Functions ---

function validateTitle(text) {
  const trimmed = String(text || "").trim();
  if (trimmed.length < 2 || trimmed.length > 80) {
    return "Please enter a valid title (2–80 characters).";
  }
  return null;
}

function validateAmount(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) {
    return "Please enter an amount greater than ₹0.";
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num <= 0) {
    return "Amount must be a positive number greater than 0.";
  }
  return null;
}

function validateDate(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) {
    return "Please select a valid calendar date.";
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return "Invalid date format.";
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dateObj = new Date(year, month - 1, day);
  if (
    dateObj.getFullYear() !== year ||
    dateObj.getMonth() !== month - 1 ||
    dateObj.getDate() !== day
  ) {
    return "Please enter a valid calendar date.";
  }
  return null;
}

function validateCategory(value) {
  const trimmed = String(value || "").trim();
  const knownCategories = new Set([
    ...DEFAULT_CATEGORIES,
    ...Object.keys(state.budgets)
  ]);
  if (!trimmed || !knownCategories.has(trimmed)) {
    return "Please select a valid expense category.";
  }
  return null;
}

// --- Local Storage Persistence ---

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("Failed to save to localStorage:", err);
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    state = {
      incomes: Array.isArray(parsed.incomes) ? parsed.incomes : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      budgets:
        parsed.budgets && typeof parsed.budgets === "object"
          ? parsed.budgets
          : {}
    };
  } catch (err) {
    console.error("Failed to load from localStorage:", err);
  }
}

// --- Calculations & Aggregation ---

function getSelectedMonth() {
  const monthInput = document.getElementById("month");
  return monthInput && monthInput.value
    ? monthInput.value
    : new Date().toISOString().slice(0, 7);
}

function computeSummary() {
  const selectedMonth = getSelectedMonth();

  const monthIncomes = state.incomes.filter((item) =>
    item.date.startsWith(selectedMonth)
  );
  const monthExpenses = state.expenses.filter((item) =>
    item.date.startsWith(selectedMonth)
  );

  const totalIncome = monthIncomes.reduce((sum, item) => sum + item.amount, 0);
  const totalExpenses = monthExpenses.reduce(
    (sum, item) => sum + item.amount,
    0
  );
  const balance = totalIncome - totalExpenses;
  const savingsRate =
    totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(1) : "0.0";

  return {
    selectedMonth,
    monthIncomes,
    monthExpenses,
    totalIncome,
    totalExpenses,
    balance,
    savingsRate
  };
}

function categoryStats(expenses) {
  const categoryNames = Array.from(
    new Set([
      ...DEFAULT_CATEGORIES,
      ...Object.keys(state.budgets),
      ...expenses.map((e) => e.category)
    ])
  );

  return categoryNames.map((category) => {
    const limit = state.budgets[category] || 0;
    const spent = expenses
      .filter((e) => e.category === category)
      .reduce((sum, e) => sum + e.amount, 0);

    let utilization = null;
    let statusText = "No Limit Set";
    let statusClass = "";

    if (limit > 0) {
      utilization = (spent / limit) * 100;
      if (utilization > 100) {
        statusText = "Over Budget";
        statusClass = "over";
      } else if (utilization >= 80) {
        statusText = "Near Limit";
        statusClass = "warn";
      } else {
        statusText = "Within Budget";
        statusClass = "ok";
      }
    } else if (spent > 0) {
      statusText = "Unbudgeted Spend";
      statusClass = "warn";
    }

    return {
      category,
      limit,
      spent,
      utilization,
      statusText,
      statusClass
    };
  });
}

// --- UI Rendering ---

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (ch) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return map[ch];
  });
}

function formatDisplayDate(isoDate) {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function renderCategoryOptions() {
  const select = document.getElementById("expenseCategory");
  const currentVal = select.value;
  const categories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...Object.keys(state.budgets)])
  );

  select.innerHTML =
    '<option value="">Select category</option>' +
    categories
      .map(
        (cat) =>
          `<option value="${escapeHTML(cat)}">${escapeHTML(cat)}</option>`
      )
      .join("");

  if (categories.includes(currentVal)) {
    select.value = currentVal;
  }
}

function render() {
  renderCategoryOptions();
  const summary = computeSummary();

  document.getElementById("totalIncome").textContent = formatINR(
    summary.totalIncome
  );
  document.getElementById("totalExpenses").textContent = formatINR(
    summary.totalExpenses
  );

  const balanceEl = document.getElementById("balance");
  balanceEl.textContent = formatINR(summary.balance);
  balanceEl.style.color = summary.balance < 0 ? "var(--bad)" : "var(--primary)";

  document.getElementById("savingsRate").textContent = `${summary.savingsRate}%`;

  // Category Utilization Table
  const stats = categoryStats(summary.monthExpenses);
  const categoryTable = document.getElementById("categoryTable");
  if (stats.length === 0) {
    categoryTable.innerHTML =
      '<tr><td colspan="5">No categories configured yet.</td></tr>';
  } else {
    categoryTable.innerHTML = stats
      .map((row) => {
        const limitDisplay = row.limit > 0 ? formatINR(row.limit) : "—";
        const utilDisplay =
          row.utilization !== null ? `${row.utilization.toFixed(1)}%` : "—";
        return `
          <tr>
            <td>${escapeHTML(row.category)}</td>
            <td>${limitDisplay}</td>
            <td>${formatINR(row.spent)}</td>
            <td>${utilDisplay}</td>
            <td class="${row.statusClass}">${row.statusText}</td>
          </tr>
        `;
      })
      .join("");
  }

  // Transaction Ledger Table
  const transactions = [
    ...summary.monthIncomes.map((i) => ({
      id: i.id,
      type: "Income",
      category: "Income",
      description: i.source,
      amount: i.amount,
      date: i.date
    })),
    ...summary.monthExpenses.map((e) => ({
      id: e.id,
      type: "Expense",
      category: e.category,
      description: e.description,
      amount: e.amount,
      date: e.date
    }))
  ].sort((a, b) => a.date.localeCompare(b.date));

  const ledgerEl = document.getElementById("ledger");
  if (transactions.length === 0) {
    ledgerEl.innerHTML =
      '<tr><td colspan="6">No transactions recorded for this month.</td></tr>';
  } else {
    ledgerEl.innerHTML = transactions
      .map((tx) => {
        const isIncome = tx.type === "Income";
        const signedAmount = `${isIncome ? "+" : "-"}${formatINR(tx.amount)}`;
        const amountClass = isIncome ? "ok" : "over";
        return `
          <tr>
            <td>${formatDisplayDate(tx.date)}</td>
            <td>${tx.type}</td>
            <td>${escapeHTML(tx.category)}</td>
            <td>${escapeHTML(tx.description)}</td>
            <td class="${amountClass}">${signedAmount}</td>
            <td><button type="button" class="danger" data-delete-type="${tx.type}" data-delete-id="${tx.id}">Delete</button></td>
          </tr>
        `;
      })
      .join("");
  }
}

// --- Event Listeners & Initialization ---

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

document.addEventListener("DOMContentLoaded", () => {
  load();

  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);

  const monthInput = document.getElementById("month");
  monthInput.value = currentMonth;
  document.getElementById("incomeDate").value = today;
  document.getElementById("expenseDate").value = today;

  monthInput.addEventListener("change", render);

  // Add Income Form
  document.getElementById("incomeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("incomeError");
    errorEl.textContent = "";

    const source = document.getElementById("incomeSource").value;
    const amountRaw = document.getElementById("incomeAmount").value;
    const date = document.getElementById("incomeDate").value;

    const err =
      validateTitle(source) || validateAmount(amountRaw) || validateDate(date);
    if (err) {
      errorEl.textContent = err;
      return;
    }

    state.incomes.push({
      id: generateId(),
      source: source.trim(),
      amount: toPaise(amountRaw),
      date
    });

    monthInput.value = date.slice(0, 7);
    save();
    render();
    document.getElementById("incomeSource").value = "";
    document.getElementById("incomeAmount").value = "";
  });

  // Set Category Budget Form
  document.getElementById("budgetForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("budgetError");
    errorEl.textContent = "";

    const category = document.getElementById("budgetCategory").value;
    const limitRaw = document.getElementById("budgetLimit").value;

    const err = validateTitle(category) || validateAmount(limitRaw);
    if (err) {
      errorEl.textContent = err;
      return;
    }

    state.budgets[category.trim()] = toPaise(limitRaw);
    save();
    render();
    document.getElementById("budgetCategory").value = "";
    document.getElementById("budgetLimit").value = "";
  });

  // Add Expense Form
  document.getElementById("expenseForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("expenseError");
    errorEl.textContent = "";

    const description = document.getElementById("expenseDesc").value;
    const category = document.getElementById("expenseCategory").value;
    const amountRaw = document.getElementById("expenseAmount").value;
    const date = document.getElementById("expenseDate").value;

    const err =
      validateTitle(description) ||
      validateCategory(category) ||
      validateAmount(amountRaw) ||
      validateDate(date);
    if (err) {
      errorEl.textContent = err;
      return;
    }

    state.expenses.push({
      id: generateId(),
      description: description.trim(),
      category: category.trim(),
      amount: toPaise(amountRaw),
      date
    });

    monthInput.value = date.slice(0, 7);
    save();
    render();
    document.getElementById("expenseDesc").value = "";
    document.getElementById("expenseAmount").value = "";
  });

  // Delete Transaction
  document.getElementById("ledger").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-delete-id]");
    if (!btn) return;
    const id = btn.getAttribute("data-delete-id");
    const type = btn.getAttribute("data-delete-type");

    if (type === "Income") {
      state.incomes = state.incomes.filter((item) => item.id !== id);
    } else {
      state.expenses = state.expenses.filter((item) => item.id !== id);
    }
    save();
    render();
  });

  // Print / Preview Summary
  document.getElementById("printBtn").addEventListener("click", () => {
    window.print();
  });

  // Reset All Data
  document.getElementById("resetBtn").addEventListener("click", () => {
    if (!confirm("Clear all saved incomes, budgets, and expenses?")) return;
    state = { incomes: [], expenses: [], budgets: {} };
    save();
    render();
  });

  render();
});
