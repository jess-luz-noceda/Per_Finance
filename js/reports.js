
/* =========================
   PerFinance
   Reports and Analytics
========================= */

"use strict";

/* =========================
   Report Elements
========================= */

const reportMonthInput =
    document.getElementById("report-month");

let incomeExpenseChart = null;
let spendingBreakdownChart = null;


/* =========================
   Currency Formatting
========================= */

function formatReportCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}


/* =========================
   Dynamic Report Summary
========================= */

function updateReportSummary(summary) {

    const incomeElement =
        document.getElementById("report-income");

    const expensesElement =
        document.getElementById("report-expenses");

    const savingsElement =
        document.getElementById("report-savings");

    const savingsRateElement =
        document.getElementById("savings-rate");

    incomeElement.textContent =
        formatReportCurrency(summary.income);

    expensesElement.textContent =
        formatReportCurrency(summary.expenses);

    savingsElement.textContent =
        formatReportCurrency(summary.balance);

    savingsRateElement.textContent =
        summary.savingsRate === null
            ? "N/A"
            : summary.savingsRate.toFixed(1) + "%";

    savingsElement.style.color =
        summary.balance < 0
            ? "#dc2626"
            : "#059669";

    savingsRateElement.style.color =
        summary.savingsRate === null
            ? "#64748b"
            : summary.savingsRate < 0
                ? "#dc2626"
                : "#059669";
}


/* =========================
   Income vs Expenses Chart
========================= */

function updateIncomeExpenseChart(summary) {

    if (typeof Chart === "undefined") {

        console.error("Chart.js is not available.");

        return;
    }

    const canvas =
        document.getElementById("incomeExpenseChart");

    if (!canvas) {

        console.error("Chart canvas not found.");

        return;
    }

    if (incomeExpenseChart) {

        incomeExpenseChart.destroy();
    }

    incomeExpenseChart = new Chart(canvas, {

        type: "bar",

        data: {

            labels: ["Income", "Expenses"],

            datasets: [{

                label: "Amount (₹)",

                data: [
                    summary.income,
                    summary.expenses
                ],

                backgroundColor: [
                    "#059669",
                    "#dc2626"
                ],

                borderRadius: 6,

                maxBarThickness: 80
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

                            return formatReportCurrency(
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

    console.log("Income vs Expenses chart updated!");
}


/* =========================
   Expense Breakdown Chart
========================= */

function updateSpendingBreakdownChart(summary) {

    if (typeof Chart === "undefined") {
        console.error("Chart.js is not available.");
        return;
    }

    const canvas =
        document.getElementById("spendingBreakdownChart");

    if (!canvas) {
        console.error("Spending chart canvas not found.");
        return;
    }

    // Destroy previous chart
    if (spendingBreakdownChart) {
        spendingBreakdownChart.destroy();
    }

    const categories = Object.keys(summary.categories);

    const amounts = Object.values(summary.categories);

    // Category colours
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

    spendingBreakdownChart = new Chart(canvas, {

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

                borderWidth: 2,

                borderColor: "#ffffff",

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
                                formatReportCurrency(amount) +
                                " (" +
                                percentage.toFixed(1) +
                                "%)";
                        }
                    }
                }
            }
        }
    });

    console.log("Expense breakdown chart updated!");
}


/* =========================
   Highest Spending Category
========================= */

function updateHighestSpendingCategory(summary) {

    const highest = summary.highestCategory;

    document.getElementById("highest-category")
        .textContent = highest.category;

    document.getElementById("highest-amount")
        .textContent = formatReportCurrency(
            highest.amount
        );

    document.getElementById("highest-percentage")
        .textContent =
            highest.percentage.toFixed(1) + "%";
}


/* =========================
   Category Expense Report
========================= */

function updateCategoryReport(summary) {

    const tableBody =
        document.getElementById("category-report-list");

    const totalElement =
        document.getElementById("category-report-total");

    const percentageElement =
        document.getElementById(
            "category-report-percentage"
        );

    tableBody.innerHTML = "";

    const categories =
        Object.entries(summary.categories)
            .sort((a, b) => b[1] - a[1]);

    if (categories.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 3;

        cell.style.textAlign = "center";

        cell.textContent =
            "No recorded expenses for this month.";

        row.appendChild(cell);

        tableBody.appendChild(row);
    }

    categories.forEach(([category, amount]) => {

        const percentage =
            summary.expenses > 0
                ? (amount / summary.expenses) * 100
                : 0;

        const row = document.createElement("tr");

        const values = [
            category,
            formatReportCurrency(amount),
            percentage.toFixed(1) + "%"
        ];

        values.forEach(value => {

            const cell =
                document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        tableBody.appendChild(row);
    });

    totalElement.textContent =
        formatReportCurrency(summary.expenses);

    percentageElement.textContent =
        summary.expenses > 0 ? "100%" : "0%";
}


/* =========================
   Estimated Expenses
========================= */

function updateEstimatedExpenses(summary) {

    const estimatedElement =
        document.getElementById("estimated-expenses");

    estimatedElement.textContent =
        formatReportCurrency(
            summary.estimatedExpenses
        );
}


/* =========================
   Automatic Spending Insights
========================= */

function updateSpendingInsights(summary) {

    const container =
        document.getElementById("spending-insights");

    container.innerHTML = "";

    const insights = [];

    // Highest spending category
    if (summary.expenses > 0) {

        const highest = summary.highestCategory;

        insights.push(
            highest.category +
            " is your highest-spending category, " +
            "accounting for " +
            highest.percentage.toFixed(1) +
            "% of recorded expenses."
        );

    } else {

        insights.push(
            "No recorded expenses for this month."
        );
    }

    // Income and expense comparison
    if (summary.income === 0 &&
        summary.expenses === 0) {

        insights.push(
            "No recorded income or expenses " +
            "for this month."
        );

    } else if (summary.balance > 0) {

        insights.push(
            "Your recorded income exceeds expenses by " +
            formatReportCurrency(summary.balance) +
            " this month."
        );

    } else if (summary.balance < 0) {

        insights.push(
            "Your recorded expenses exceed income by " +
            formatReportCurrency(
                Math.abs(summary.balance)
            ) + " this month."
        );

    } else {

        insights.push(
            "Your recorded income and expenses are equal."
        );
    }

    // Budget insight
    const budgetSummary =
        getBudgetSummary(summary.month);

    if (budgetSummary.budget === 0) {

        insights.push(
            "No monthly budget has been set."
        );

    } else if (budgetSummary.remaining < 0) {

        insights.push(
            "You have exceeded your monthly budget by " +
            formatReportCurrency(
                Math.abs(budgetSummary.remaining)
            ) + "."
        );

    } else if (budgetSummary.remaining === 0) {

        insights.push(
            "You have reached your monthly budget limit."
        );

    } else if (budgetSummary.percentage >= 80) {

        insights.push(
            "Warning! You have used " +
            budgetSummary.percentage.toFixed(1) +
            "% of your monthly budget."
        );

    } else {

        insights.push(
            "You have used " +
            budgetSummary.percentage.toFixed(1) +
            "% of your monthly budget."
        );
    }

    // Estimated expenses insight
    if (summary.estimatedExpenses > 0) {

        insights.push(
            "You have " +
            formatReportCurrency(
                summary.estimatedExpenses
            ) +
            " in estimated expenses, separate " +
            "from recorded spending."
        );
    }

    // Display insights
    insights.forEach(insight => {

        const paragraph =
            document.createElement("p");

        paragraph.textContent = insight;

        container.appendChild(paragraph);
    });
}


/* =========================
   Load Monthly Report
========================= */


/* =========================
   Load Monthly Report
========================= */

function loadMonthlyReport() {

    const month = reportMonthInput.value;

    if (!month) {
        return;
    }

    const summary = getMonthlySummary(month);

    // Summary cards
    updateReportSummary(summary);

    // Charts
    updateIncomeExpenseChart(summary);

    updateSpendingBreakdownChart(summary);

    // Highest spending category
    updateHighestSpendingCategory(summary);

    // Category expense table
    updateCategoryReport(summary);

    // Estimated expenses
    updateEstimatedExpenses(summary);

    // Automatic insights
    updateSpendingInsights(summary);

    console.log("Selected report month:", month);

    console.log("Monthly Report:", summary);
}



/* =========================
   Initialize Reports Page
========================= */

function initializeReportsPage() {

    reportMonthInput.value = getCurrentMonth();

    reportMonthInput.addEventListener(
        "change",
        loadMonthlyReport
    );

    loadMonthlyReport();

    console.log(
        "PerFinance Reports loaded successfully!"
    );
}

initializeReportsPage();
