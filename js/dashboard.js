
/* =========================
   PerFinance
   Dashboard Management
========================= */

"use strict";

/* =========================
   Currency Formatting
========================= */

function formatDashboardCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

/* =========================
   Update Summary Cards
========================= */

function updateSummaryCards() {

    const month = getCurrentMonth();

    const summary = getMonthlySummary(month);

    const budgets = getBudgets();

    const budget = budgets[month] || 0;

    document.getElementById("total-income")
        .textContent =
        formatDashboardCurrency(summary.income);

    document.getElementById("total-expenses")
        .textContent =
        formatDashboardCurrency(summary.expenses);

    document.getElementById("total-balance")
        .textContent =
        formatDashboardCurrency(summary.balance);

    document.getElementById("monthly-budget")
        .textContent = budget > 0
            ? formatDashboardCurrency(budget)
            : "Not set";

    // Change balance colour when negative
    document.getElementById("total-balance")
        .style.color = summary.balance < 0
            ? "#dc2626"
            : "#2563eb";

    console.log("Dashboard Summary:", summary);
}

/* =========================
   Update Budget Overview
========================= */

function updateBudgetOverview() {

    const month = getCurrentMonth();

    const expenses = getTotalExpenses(month);

    const budgets = getBudgets();

    const budget = budgets[month] || 0;

    const spentLabel =
        document.getElementById("dashboard-spent");

    const budgetLabel =
        document.getElementById("dashboard-budget-limit");

    const progressBar =
        document.getElementById("dashboard-budget-progress");

    const message =
        document.getElementById("dashboard-budget-message");

    spentLabel.textContent =
        formatDashboardCurrency(expenses) + " spent";

    // Handle missing budget
    if (budget <= 0) {

        budgetLabel.textContent = "No budget set";

        progressBar.style.width = "0%";

        message.textContent =
            "Set a monthly budget to track your spending.";

        return;
    }

    budgetLabel.textContent =
        formatDashboardCurrency(budget) + " budget";

    const percentage = (expenses / budget) * 100;

    progressBar.style.width =
        Math.min(percentage, 100) + "%";

    // Budget status colours
    if (percentage >= 100) {

        progressBar.style.backgroundColor = "#dc2626";

    } else if (percentage >= 80) {

        progressBar.style.backgroundColor = "#f59e0b";

    } else {

        progressBar.style.backgroundColor = "#059669";
    }

    message.textContent =
        percentage.toFixed(1) +
        "% of your monthly budget used.";

    if (expenses > budget) {

        message.textContent +=
            " Monthly budget exceeded.";

    } else if (expenses === budget) {

        message.textContent +=
            " Monthly budget reached.";
    }
}

/* =========================
   Recent Transactions
========================= */

function updateRecentTransactions() {

    const transactionList =
        document.getElementById("recent-transactions");

    const transactions = getTransactions()

        .filter(transaction =>
            transaction.status === "recorded"
        )

        .sort((a, b) =>
            b.date.localeCompare(a.date)
        )

        .slice(0, 5);

    // Remove static sample rows
    transactionList.innerHTML = "";

    if (transactions.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.style.textAlign = "center";

        cell.textContent =
            "No recorded transactions yet.";

        row.appendChild(cell);

        transactionList.appendChild(row);

        return;
    }

    transactions.forEach(transaction => {

        const row = document.createElement("tr");

        const formattedDate = new Date(
            transaction.date + "T00:00:00"
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

        const typeLabel =
            transaction.type === "income"
                ? "Income"
                : "Expense";

        const sign =
            transaction.type === "income"
                ? "+"
                : "-";

        const formattedAmount =
            sign +
            formatDashboardCurrency(transaction.amount);

        const values = [
            transaction.description,
            transaction.category,
            formattedDate,
            typeLabel,
            formattedAmount
        ];

        values.forEach((value, index) => {

            const cell = document.createElement("td");

            cell.textContent = value;

            if (index === 4) {

                cell.className = transaction.type;
            }

            row.appendChild(cell);
        });

        transactionList.appendChild(row);
    });
}

/* =========================
   Initialize Dashboard
========================= */

function initializeDashboard() {

    updateSummaryCards();

    updateBudgetOverview();

    updateRecentTransactions();

    console.log(
        "PerFinance Dashboard loaded successfully!"
    );
}

// Start Dashboard
initializeDashboard();

// Refresh when returning through browser history
window.addEventListener("pageshow", function(event) {

    if (event.persisted) {
        initializeDashboard();
    }
});
