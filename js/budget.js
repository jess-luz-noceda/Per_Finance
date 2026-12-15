
/* =========================
   PerFinance
   Budget Management
========================= */

"use strict";

/* =========================
   Access HTML Elements
========================= */

const budgetForm =
    document.getElementById("budget-form");

const budgetMonthInput =
    document.getElementById("budget-month");

const budgetAmountInput =
    document.getElementById("budget-amount");

const saveBudgetButton =
    document.getElementById("save-budget-btn");

/* =========================
   Initialize Budget Page
========================= */


/* =========================
   Retrieve Monthly Budget
========================= */


/* =========================
   Currency Formatting
========================= */

function formatBudgetCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

/* =========================
   Update Budget Summary
========================= */

function updateBudgetSummary() {

    const month = budgetMonthInput.value;

    const summary = getBudgetSummary(month);

    const budgetTotal =
        document.getElementById("budget-total");

    const budgetSpent =
        document.getElementById("budget-spent");

    const budgetRemaining =
        document.getElementById("budget-remaining");

    budgetTotal.textContent = summary.budget > 0
        ? formatBudgetCurrency(summary.budget)
        : "Not set";

    budgetSpent.textContent =
        formatBudgetCurrency(summary.spent);

    budgetRemaining.textContent =
        summary.remaining === null
            ? "N/A"
            : formatBudgetCurrency(summary.remaining);

    budgetRemaining.style.color =
        summary.remaining === null
            ? "#64748b"
            : summary.remaining < 0
                ? "#dc2626"
                : "#059669";

    console.log("Budget Summary:", summary);
}


/* =========================
   Dynamic Budget Progress
========================= */

function updateBudgetProgress() {

    const month = budgetMonthInput.value;

    const summary = getBudgetSummary(month);

    const spentLabel =
        document.getElementById("spent-label");

    const limitLabel =
        document.getElementById("limit-label");

    const progressBar =
        document.getElementById("budget-progress");

    const percentageLabel =
        document.getElementById("budget-percentage");

    // Display recorded expenses
    spentLabel.textContent =
        formatBudgetCurrency(summary.spent) + " spent";

    // Handle months without a budget
    if (summary.budget === 0) {

        limitLabel.textContent = "No budget set";

        progressBar.style.width = "0%";

        progressBar.style.backgroundColor = "#059669";

        percentageLabel.textContent =
            "Set a monthly budget to track spending.";

        return;
    }

    // Display monthly budget
    limitLabel.textContent =
        formatBudgetCurrency(summary.budget) + " budget";

    const percentage = summary.percentage;

    // Prevent the progress bar from overflowing
    progressBar.style.width =
        Math.min(percentage, 100) + "%";

    // Display actual usage percentage
    percentageLabel.textContent =
        percentage.toFixed(1) +
        "% of your monthly budget used.";

    // Update progress bar colour
    if (percentage >= 100) {

        progressBar.style.backgroundColor = "#dc2626";

    } else if (percentage >= 80) {

        progressBar.style.backgroundColor = "#f59e0b";

    } else {

        progressBar.style.backgroundColor = "#059669";
    }

    console.log("Budget usage:", percentage);
}
 
/* =========================
   Dynamic Budget Alerts
========================= */

function updateBudgetAlert() {

    const month = budgetMonthInput.value;

    const summary = getBudgetSummary(month);

    const alertBox =
        document.getElementById("budget-alert");

    // Remove previous alert styles
    alertBox.classList.remove(
        "alert-success",
        "alert-warning",
        "alert-danger",
        "alert-info"
    );

    // No monthly budget
    if (summary.budget === 0) {

        alertBox.classList.add("alert-info");

        alertBox.textContent =
            "No monthly budget set. Set a budget to track your spending.";

        return;
    }

    // Budget exceeded
    if (summary.remaining < 0) {

        alertBox.classList.add("alert-danger");

        alertBox.textContent =
            "Budget exceeded! You have exceeded your monthly budget by " +
            formatBudgetCurrency(
                Math.abs(summary.remaining)
            ) + ".";

    // Budget limit reached
    } else if (summary.remaining === 0) {

        alertBox.classList.add("alert-danger");

        alertBox.textContent =
            "Budget limit reached! You have used your entire monthly budget.";

    // Approaching budget limit
    } else if (summary.percentage >= 80) {

        alertBox.classList.add("alert-warning");

        alertBox.textContent =
            "Warning! You have used " +
            summary.percentage.toFixed(1) +
            "% of your monthly budget. Remaining budget: " +
            formatBudgetCurrency(summary.remaining) +
            ".";

    // Within budget
    } else {

        alertBox.classList.add("alert-success");

        alertBox.textContent =
            "You are within your monthly budget. Remaining budget: " +
            formatBudgetCurrency(summary.remaining) +
            ".";
    }
}

/* =========================
   Category-wise Spending
========================= */

function updateCategorySpending() {

    const month = budgetMonthInput.value;

    const categories = getCategorySpending(month);

    const totalExpenses = getTotalExpenses(month);

    const categoryList =
        document.getElementById("category-budget-list");

    categoryList.innerHTML = "";

    // Category colours
    const categoryColors = {
        Food: "#059669",
        Travel: "#f59e0b",
        Shopping: "#2563eb",
        Education: "#8b5cf6",
        Entertainment: "#ec4899",
        Health: "#ef4444",
        Bills: "#0891b2",
        Salary: "#14b8a6",
        Other: "#64748b"
    };

    // Sort categories by spending
    const sortedCategories = Object.entries(categories)
        .sort((a, b) => b[1] - a[1]);

    // Handle months without expenses
    if (sortedCategories.length === 0) {

        const message = document.createElement("p");

        message.className = "empty-category";

        message.textContent =
            "No recorded expenses for this month.";

        categoryList.appendChild(message);

        return;
    }

    sortedCategories.forEach(([category, amount]) => {

        const percentage = totalExpenses > 0
            ? (amount / totalExpenses) * 100
            : 0;

        // Main category container
        const item = document.createElement("div");

        item.className = "category-item";

        // Category details
        const details = document.createElement("div");

        details.className = "category-details";

        const name = document.createElement("span");

        name.textContent = category;

        const value = document.createElement("strong");

        value.textContent = formatBudgetCurrency(amount);

        details.appendChild(name);

        details.appendChild(value);

        // Progress bar
        const progress = document.createElement("div");

        progress.className = "category-progress";

        const fill = document.createElement("div");

        fill.className = "category-fill";

        fill.style.width =
            Math.min(percentage, 100) + "%";

        fill.style.backgroundColor =
            categoryColors[category] || "#64748b";

        progress.appendChild(fill);

        // Percentage label
        const percentageLabel =
            document.createElement("p");

        percentageLabel.className =
            "category-percentage-label";

        percentageLabel.textContent =
            percentage.toFixed(1) +
            "% of total expenses";

        // Assemble category
        item.appendChild(details);

        item.appendChild(progress);

        item.appendChild(percentageLabel);

        categoryList.appendChild(item);
    });
}




function loadMonthlyBudget() {

    const month = budgetMonthInput.value;

    const budgets = getBudgets();

    const savedBudget = budgets[month];

    if (Number.isFinite(savedBudget) && savedBudget > 0) {

        // Display existing budget
        budgetAmountInput.value = savedBudget;

        saveBudgetButton.textContent = "Update Budget";

    } else {

        // No saved budget for selected month
        budgetAmountInput.value = "";

        saveBudgetButton.textContent = "Save Budget";
    }

    console.log("Selected month:", month);

    console.log("Retrieved budget:", savedBudget);

    updateBudgetSummary();
    updateBudgetProgress();
    updateBudgetAlert();
    updateCategorySpending();
    updateSpendingInsight();
}


function initializeBudgetPage() {

    // Set current month automatically
    budgetMonthInput.value = getCurrentMonth();

    // Enable Save Budget button
    saveBudgetButton.disabled = false;

    // Retrieve saved monthly budget
    loadMonthlyBudget();

    console.log(
        "PerFinance Budget Management loaded successfully!"
    );

    console.log(
        "Budget form connected:",
        budgetForm !== null
    );
}


/* =========================
   Create or Update Budget
========================= */

function handleSaveBudget(event) {

    event.preventDefault();

    const month = budgetMonthInput.value;

    const amount = Number(
        budgetAmountInput.value
    );

    // Validate selected month
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {

        alert("Please select a valid month.");

        return;
    }

    // Validate budget amount
    if (
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > 100000000 ||
        !/^\d+(\.\d{1,2})?$/.test(
            budgetAmountInput.value
        )
    ) {

        alert(
            "Please enter a valid budget amount with up to two decimal places."
        );

        return;
    }

    // Retrieve existing budgets
    const budgets = getBudgets();

    // Check whether a budget already exists
    const isUpdate = Object.prototype.hasOwnProperty.call(
        budgets,
        month
    );

    // Create or update the selected month
    budgets[month] = amount;

    // Save budget data
    if (!saveBudgets(budgets)) {

        alert("Unable to save budget. Please try again.");

        return;
    }

    // Display success message
    if (isUpdate) {

        alert("Monthly budget updated successfully!");

    } else {

        alert("Monthly budget created successfully!");
    }

    console.log("Saved budgets:", getBudgets());
    loadMonthlyBudget();
}

/* =========================
   Form Event Listener
========================= */

budgetForm.addEventListener(
    "submit",
    handleSaveBudget
);

/* =========================
   Month Change Event
========================= */

budgetMonthInput.addEventListener(
    "change",
    loadMonthlyBudget
);


/* =========================
   Start Budget Management
========================= */

initializeBudgetPage();
