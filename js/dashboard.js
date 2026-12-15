
/* =========================
   PerFinance
   Dashboard Management
========================= */

"use strict";
let dashboardSpendingChart = null;
let dashboardCategoryChart = null;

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

    const budget = getMonthlyBudget(month);

    document.getElementById("total-income").textContent =
        formatDashboardCurrency(summary.income);

    document.getElementById("total-expenses").textContent =
        formatDashboardCurrency(summary.expenses);

    document.getElementById("total-balance").textContent =
        formatDashboardCurrency(summary.balance);

    document.getElementById("monthly-budget").textContent =
        budget > 0
            ? formatDashboardCurrency(budget)
            : "Not set";

    document.getElementById("total-balance").style.color =
        summary.balance < 0
            ? "#dc2626"
            : "#2563eb";

    console.log("Dashboard Summary:", summary);
}


/* =========================
   Dashboard Budget Overview
========================= */

function updateBudgetOverview() {

    const month = getCurrentMonth();

    const summary = getBudgetSummary(month);

    const spentLabel =
        document.getElementById("dashboard-spent");

    const budgetLabel =
        document.getElementById("dashboard-budget-limit");

    const progressBar =
        document.getElementById("dashboard-budget-progress");

    const message =
        document.getElementById("dashboard-budget-message");

    spentLabel.textContent =
        formatDashboardCurrency(summary.spent) + " spent";

    // No budget set
    if (summary.budget === 0) {

        budgetLabel.textContent = "No budget set";

        progressBar.style.width = "0%";

        message.textContent =
            "Set a monthly budget to track your spending.";

        message.style.color = "#64748b";

        return;
    }

    budgetLabel.textContent =
        formatDashboardCurrency(summary.budget) + " budget";

    const percentage = summary.percentage;

    progressBar.style.width =
        Math.min(percentage, 100) + "%";

    // Budget exceeded
    if (summary.remaining < 0) {

        progressBar.style.backgroundColor = "#dc2626";

        message.style.color = "#dc2626";

        message.textContent =
            "Budget exceeded by " +
            formatDashboardCurrency(
                Math.abs(summary.remaining)
            ) + ".";

    // Budget reached
    } else if (summary.remaining === 0) {

        progressBar.style.backgroundColor = "#dc2626";

        message.style.color = "#dc2626";

        message.textContent =
            "Monthly budget limit reached.";

    // Approaching budget limit
    } else if (percentage >= 80) {

        progressBar.style.backgroundColor = "#f59e0b";

        message.style.color = "#92400e";

        message.textContent =
            "Warning! " +
            percentage.toFixed(1) +
            "% of your monthly budget used.";

    // Within budget
    } else {

        progressBar.style.backgroundColor = "#059669";

        message.style.color = "#059669";

        message.textContent =
            percentage.toFixed(1) +
            "% of your monthly budget used. Remaining: " +
            formatDashboardCurrency(summary.remaining);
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
   Monthly Spending Trend
========================= */

function updateDashboardSpendingChart() {

    if (typeof Chart === "undefined") {
        console.error("Chart.js is not available.");
        return;
    }

    const canvas =
        document.getElementById("spendingChart");

    if (!canvas) {
        console.error("Spending canvas not found.");
        return;
    }

    if (dashboardSpendingChart) {
        dashboardSpendingChart.destroy();
    }

    const labels = [];
    const amounts = [];

    const today = new Date();

    // Retrieve the last six months
    for (let i = 5; i >= 0; i--) {

        const date = new Date(
            today.getFullYear(),
            today.getMonth() - i,
            1
        );

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const monthKey = `${year}-${month}`;

        labels.push(
            date.toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric"
            })
        );

        amounts.push(
            getTotalExpenses(monthKey)
        );
    }

    dashboardSpendingChart = new Chart(canvas, {

        type: "line",

        data: {

            labels: labels,

            datasets: [{

                label: "Monthly Expenses",

                data: amounts,

                borderColor: "#2563eb",

                backgroundColor:
                    "rgba(37, 99, 235, 0.12)",

                fill: true,

                tension: 0.3,

                borderWidth: 3,

                pointRadius: 4,

                pointHoverRadius: 6
            }]
        },

        options: {

            responsive: true,

            plugins: {

                legend: {
                    display: false
                },

                tooltip: {

                    callbacks: {

                        label: function(context) {

                            return formatDashboardCurrency(
                                context.parsed.y
                            );
                        }
                    }
                }
            },

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: {

                        callback: function(value) {

                            return "₹" +
                                value.toLocaleString("en-IN");
                        }
                    }
                }
            }
        }
    });

    console.log("Dashboard spending chart updated!");
}


/* =========================
   Dashboard Category Chart
========================= */

function updateDashboardCategoryChart() {

    if (typeof Chart === "undefined") {
        console.error("Chart.js is not available.");
        return;
    }

    const canvas =
        document.getElementById("categoryChart");

    if (!canvas) {
        console.error("Category canvas not found.");
        return;
    }

    if (dashboardCategoryChart) {
        dashboardCategoryChart.destroy();
    }

    const month = getCurrentMonth();

    const summary = getMonthlySummary(month);

    const categories = Object.keys(summary.categories);

    const amounts = Object.values(summary.categories);

    const categoryColors = {
        Food: "#059669",
        Shopping: "#2563eb",
        Travel: "#f59e0b",
        Education: "#8b5cf6",
        Entertainment: "#ec4899",
        Health: "#ef4444",
        Bills: "#0891b2",
        Salary: "#14b8a6",
        Other: "#64748b"
    };

    const colors = categories.map(category =>
        categoryColors[category] || "#64748b"
    );

    const hasExpenses = summary.expenses > 0;

    dashboardCategoryChart = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: hasExpenses
                ? categories
                : ["No recorded expenses"],

            datasets: [{

                data: hasExpenses
                    ? amounts
                    : [1],

                backgroundColor: hasExpenses
                    ? colors
                    : ["#e2e8f0"],

                borderColor: "#ffffff",

                borderWidth: 2,

                hoverOffset: 8
            }]
        },

        options: {

            responsive: true,

            cutout: "65%",

            plugins: {

                legend: {
                    position: "bottom"
                },

                tooltip: {

                    enabled: hasExpenses,

                    callbacks: {

                        label: function(context) {

                            const amount = context.parsed;

                            const percentage =
                                (amount / summary.expenses) * 100;

                            return context.label + ": " +
                                formatDashboardCurrency(amount) +
                                " (" +
                                percentage.toFixed(1) +
                                "%)";
                        }
                    }
                }
            }
        }
    });

    console.log("Dashboard category chart updated!");
}


/* =========================
   Initialize Dashboard
========================= */

function initializeDashboard() {

    updateSummaryCards();

    updateBudgetOverview();

    updateRecentTransactions();

    updateDashboardSpendingChart();

    updateDashboardCategoryChart();

    console.log(
        "PerFinance Dashboard loaded successfully!"
    );
}
initializeDashboard();

window.addEventListener("pageshow", function(event) {

    if (event.persisted) {
        initializeDashboard();
    }
});