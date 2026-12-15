
/* =========================
   PerFinance
   LocalStorage Management
========================= */

"use strict";

/* =========================
   Storage Keys
========================= */

const STORAGE_KEYS = {
    TRANSACTIONS: "perfinance_transactions",
    BUDGETS: "perfinance_budgets"
};

/* =========================
   Save Data
========================= */

function saveData(key, data) {

    try {

        localStorage.setItem(
            key,
            JSON.stringify(data)
        );

        return true;

    } catch (error) {

        console.error("Error saving data:", error);

        return false;
    }
}

/* =========================
   Retrieve Data
========================= */

function getData(key, defaultValue = []) {

    try {

        const storedData = localStorage.getItem(key);

        if (storedData === null) {
            return defaultValue;
        }

        return JSON.parse(storedData);

    } catch (error) {

        console.error("Error retrieving data:", error);

        return defaultValue;
    }
}

/* =========================
   Transaction Storage
========================= */

function saveTransactions(data) {

    if (!Array.isArray(data)) {
        return false;
    }

    return saveData(
        STORAGE_KEYS.TRANSACTIONS,
        data
    );
}

function getTransactions() {

    const data = getData(
        STORAGE_KEYS.TRANSACTIONS,
        []
    );

    return Array.isArray(data) ? data : [];
}

/* =========================
   Budget Storage
========================= */

function saveBudgets(data) {

    if (
        data === null ||
        typeof data !== "object" ||
        Array.isArray(data)
    ) {
        return false;
    }

    return saveData(
        STORAGE_KEYS.BUDGETS,
        data
    );
}

function getBudgets() {

    const data = getData(
        STORAGE_KEYS.BUDGETS,
        {}
    );

    if (
        data !== null &&
        typeof data === "object" &&
        !Array.isArray(data)
    ) {
        return data;
    }

    return {};
}

/* =========================
   Initialization Message
========================= */

console.log("PerFinance LocalStorage loaded successfully!");


/* =========================
   Shared Financial Calculations
========================= */

// Get current month in YYYY-MM format
function getCurrentMonth() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    return `${year}-${month}`;
}

/* =========================
   Monthly Transactions
========================= */

function getMonthlyTransactions(month = getCurrentMonth()) {

    return getTransactions().filter(transaction =>

        typeof transaction.date === "string" &&
        transaction.date.slice(0, 7) === month

    );
}

/* =========================
   Total Income
========================= */

function getTotalIncome(month = getCurrentMonth()) {

    const totalPaise = getMonthlyTransactions(month)

        .filter(transaction =>
            transaction.type === "income" &&
            transaction.status === "recorded"
        )

        .reduce((total, transaction) =>
            total + Math.round(transaction.amount * 100), 0
        );

    return totalPaise / 100;
}

/* =========================
   Total Expenses
========================= */

function getTotalExpenses(month = getCurrentMonth()) {

    const totalPaise = getMonthlyTransactions(month)

        .filter(transaction =>
            transaction.type === "expense" &&
            transaction.status === "recorded"
        )

        .reduce((total, transaction) =>
            total + Math.round(transaction.amount * 100), 0
        );

    return totalPaise / 100;
}

/* =========================
   Remaining Balance
========================= */

function getRemainingBalance(month = getCurrentMonth()) {

    const income = getTotalIncome(month);

    const expenses = getTotalExpenses(month);

    return (
        Math.round(income * 100) -
        Math.round(expenses * 100)
    ) / 100;
}

/* =========================
   Estimated Expenses
========================= */

function getEstimatedExpenses(month = getCurrentMonth()) {

    const totalPaise = getMonthlyTransactions(month)

        .filter(transaction =>
            transaction.type === "expense" &&
            transaction.status === "estimated"
        )

        .reduce((total, transaction) =>
            total + Math.round(transaction.amount * 100), 0
        );

    return totalPaise / 100;
}

/* =========================
   Category-wise Spending
========================= */

function getCategorySpending(month = getCurrentMonth()) {

    const categories = Object.create(null);

    const expenses = getMonthlyTransactions(month)

        .filter(transaction =>
            transaction.type === "expense" &&
            transaction.status === "recorded"
        );

    expenses.forEach(transaction => {

        const category = transaction.category;

        if (!categories[category]) {
            categories[category] = 0;
        }

        categories[category] +=
            Math.round(transaction.amount * 100);
    });

    // Convert paise back to rupees
    Object.keys(categories).forEach(category => {

        categories[category] /= 100;
    });

    return categories;
}

/* =========================
   Highest Spending Category
========================= */

function getHighestSpendingCategory(
    month = getCurrentMonth()
) {

    const categories = getCategorySpending(month);

    const sortedCategories = Object.entries(categories)

        .sort((a, b) => b[1] - a[1]);

    if (sortedCategories.length === 0) {

        return {
            category: "None",
            amount: 0,
            percentage: 0
        };
    }

    const [category, amount] = sortedCategories[0];

    const totalExpenses = getTotalExpenses(month);

    const percentage = totalExpenses > 0
        ? (amount / totalExpenses) * 100
        : 0;

    return {
        category: category,
        amount: amount,
        percentage: percentage
    };
}

/* =========================
   Savings Rate
========================= */

function getSavingsRate(month = getCurrentMonth()) {

    const income = getTotalIncome(month);

    if (income === 0) {
        return null;
    }

    const balance = getRemainingBalance(month);

    return (balance / income) * 100;
}

/* =========================
   Monthly Financial Summary
========================= */

function getMonthlySummary(month = getCurrentMonth()) {

    return {
        month: month,
        income: getTotalIncome(month),
        expenses: getTotalExpenses(month),
        balance: getRemainingBalance(month),
        estimatedExpenses: getEstimatedExpenses(month),
        savingsRate: getSavingsRate(month),
        categories: getCategorySpending(month),
        highestCategory: getHighestSpendingCategory(month)
    };
}

console.log("PerFinance financial calculations loaded successfully!");


/* =========================
   Budget Calculations
========================= */

function getMonthlyBudget(month = getCurrentMonth()) {

    const budgets = getBudgets();

    const amount = budgets[month];

    return Number.isFinite(amount) && amount > 0
        ? amount
        : 0;
}

function getRemainingBudget(month = getCurrentMonth()) {

    const budget = getMonthlyBudget(month);

    const expenses = getTotalExpenses(month);

    if (budget === 0) {
        return null;
    }

    return (
        Math.round(budget * 100) -
        Math.round(expenses * 100)
    ) / 100;
}

function getBudgetUsage(month = getCurrentMonth()) {

    const budget = getMonthlyBudget(month);

    const expenses = getTotalExpenses(month);

    if (budget === 0) {
        return null;
    }

    return (expenses / budget) * 100;
}

function getBudgetSummary(month = getCurrentMonth()) {

    return {
        month: month,
        budget: getMonthlyBudget(month),
        spent: getTotalExpenses(month),
        remaining: getRemainingBudget(month),
        percentage: getBudgetUsage(month)
    };
}

console.log("Budget calculations loaded successfully!");
