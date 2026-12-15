
/* =========================
   PerFinance
   Transaction Management
========================= */

"use strict";

// Temporary transaction storage
// Retrieve saved transactions from LocalStorage
let transactions = getTransactions();

// Track the transaction being edited
let editingId = null;

/* =========================
   Access HTML Elements
========================= */

const transactionForm =
    document.getElementById("transaction-form");

const descriptionInput =
    document.getElementById("description");

const amountInput =
    document.getElementById("amount");

const typeInput =
    document.getElementById("type");

const categoryInput =
    document.getElementById("category");

const dateInput =
    document.getElementById("date");

const statusInput =
    document.getElementById("status");

const submitButton =
    document.getElementById("submit-btn");

const cancelEditButton =
    document.getElementById("cancel-edit-btn");

const transactionList =
    document.getElementById("transaction-list");

const searchInput =
    document.getElementById("search");

const filterType =
    document.getElementById("filter-type");

const filterMonth =
    document.getElementById("filter-month");

/* =========================
   Utility Functions
========================= */

// Format amount in Indian currency
function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

// Get today's local date
function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        today.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

/* =========================
   Initialize Transaction Page
========================= */

function initializePage() {

    // Set today's date automatically
    dateInput.value = getTodayDate();
    submitButton.disabled = false;

    // Remove static sample transactions
    // Display previously saved transactions
    displayTransactions();

    // Update the preview notice
    const notice = document.querySelector(
        ".recent-transactions .demo-notice"
    );

    if (notice) {
        notice.textContent =
        "Sample transactions are stored locally in this browser.";
    }

    // Confirm JavaScript is connected
    console.log("PerFinance JavaScript loaded successfully!");

    console.log("Transaction form connected:", transactionForm !== null);

    console.log("Currency formatting test:", formatCurrency(1500));

    console.log("Transactions:", transactions);
}

// Start the application
initializePage();


/* =========================
   Add Transaction
========================= */


function addTransaction(event) {

    event.preventDefault();

    // Collect form values
    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;
    const status = statusInput.value;

    // Validate required fields
    if (!description || !category || !date) {
        alert("Please fill in all required fields.");
        return;
    }

    // Validate amount
    
    // Validate transaction amount
    if (
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > 100000000 ||
        !/^\d+(\.\d{1,2})?$/.test(amountInput.value)
    ) {
        alert("Enter a valid amount with up to two decimal places.");
        return;
    }


    // Validate description length
    if (description.length > 100) {
        alert("Description must not exceed 100 characters.");
        return;
    }

    // Validate transaction type
    if (!["income", "expense"].includes(type)) {
        alert("Invalid transaction type.");
        return;
    }

    // Validate transaction category
    const validCategories = [
        "Food",
        "Travel",
        "Shopping",
        "Education",
        "Entertainment",
        "Health",
        "Bills",
        "Salary",
        "Other"
    ];

    if (!validCategories.includes(category)) {
        alert("Please select a valid category.");
        return;
    }

    // Validate transaction status
    if (!["recorded", "estimated"].includes(status)) {
        alert("Invalid transaction status.");
        return;
    }

    // Validate transaction date
    if (
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isFinite(Date.parse(date))
    ) {
        alert("Please enter a valid date.");
        return;
    }

    // Prevent future recorded transactions
    if (status === "recorded" && date > getTodayDate()) {
        alert("Recorded transactions cannot have a future date.");
        return;
    }



    // Check whether editing or adding
    if (editingId !== null) {

        const index = transactions.findIndex(
            item => item.id === editingId
        );

        if (index === -1) {
            alert("Transaction not found.");
            resetEditingMode();
            return;
        }

        // Update existing transaction
        
        // Keep original transaction as backup
        const originalTransaction = transactions[index];

        // Update existing transaction
        transactions[index] = {
        id: editingId,
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date,
        status: status
    };

    // Save updated transactions
    if (!saveTransactions(transactions)) {

        // Restore original transaction if saving fails
        transactions[index] = originalTransaction;

        alert("Unable to save changes. Please try again.");

        return;
    }


    alert("Transaction updated successfully!");

    } else {

        // Create a new transaction
        const transaction = {
            id: crypto.randomUUID(),
            description: description,
            amount: amount,
            type: type,
            category: category,
            date: date,
            status: status
        };

        transactions.push(transaction);

        // Save transactions to LocalStorage
        if (!saveTransactions(transactions)) {
            transactions.pop();
            alert("Unable to save transaction. Please try again.");
            return;
        }

        alert("Transaction added successfully!");
    }

    // Refresh transaction history
    displayTransactions();

    // Display updated data in console
    console.table(transactions);

    // Reset the form and editing mode
    resetEditingMode();
}


/* =========================
   Form Event Listener
========================= */

transactionForm.addEventListener(
    "submit",
    addTransaction
);


/* =========================
   Display Transactions
========================= */

function displayTransactions(filteredTransactions = getFilteredTransactions()) {

    // Clear the existing table
    transactionList.innerHTML = "";

    // Check if transactions are available
    if (filteredTransactions.length === 0) {

        transactionList.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center;">
                    No matching transactions found.
                </td>
            </tr>
        `;

        return;
    }

    // Loop through all transactions
    filteredTransactions.forEach(function(transaction) {

        // Create a new table row
        const row = document.createElement("tr");

        // Format transaction type
        const typeLabel =
            transaction.type === "income"
                ? "Income"
                : "Expense";

        // Format transaction status
        const statusLabel =
            transaction.status === "recorded"
                ? "Recorded"
                : "Estimated";

        // Format transaction amount
        const sign =
            transaction.type === "income" ? "+" : "-";

        const formattedAmount =
            sign + formatCurrency(transaction.amount);

        // Format transaction date
        const formattedDate = new Date(
            transaction.date + "T00:00:00"
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

        // Prepare table values
        const values = [
            transaction.description,
            transaction.category,
            formattedDate,
            typeLabel,
            statusLabel,
            formattedAmount
        ];

        // Create table cells
        values.forEach(function(value, index) {

            const cell = document.createElement("td");

            cell.textContent = value;

            // Apply income or expense colour
            if (index === 5) {
                cell.className = transaction.type;
            }

            row.appendChild(cell);
        });

        // Create action buttons
        const actions = document.createElement("td");

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.type = "button";
        editButton.disabled = false;
        editButton.dataset.id = transaction.id;

        editButton.addEventListener("click", function() {
    editTransaction(transaction.id);
});

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.disabled = false;
        deleteButton.dataset.id = transaction.id;
        deleteButton.addEventListener("click", function() {
    deleteTransaction(transaction.id);
});

        // Add buttons to action cell
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        row.appendChild(actions);

        // Add completed row to table
        transactionList.appendChild(row);
    });
}


/* =========================
   Delete Transaction
========================= */


/* =========================
   Delete Transaction
========================= */

function deleteTransaction(id) {

    // Find selected transaction
    const transaction = transactions.find(
        item => item.id === id
    );

    if (!transaction) {
        alert("Transaction not found.");
        return;
    }

    // Ask for confirmation
    const confirmed = confirm(
        `Are you sure you want to delete "${transaction.description}"?`
    );

    if (!confirmed) {
        return;
    }

    // Prepare updated transaction array
    const updatedTransactions = transactions.filter(
        item => item.id !== id
    );

    // Save updated array to LocalStorage
    if (!saveTransactions(updatedTransactions)) {

        alert("Unable to delete transaction. Please try again.");

        return;
    }

    // Update current transaction array
    transactions = updatedTransactions;

    // Reset editing mode if necessary
    if (editingId === id) {
        resetEditingMode();
    }

    // Refresh transaction history
    displayTransactions();

    console.log("Transaction deleted successfully!");

    console.table(transactions);
}


/* =========================
   Edit Transaction
========================= */

function editTransaction(id) {

    // Find the selected transaction
    const transaction = transactions.find(
        item => item.id === id
    );

    if (!transaction) {
        alert("Transaction not found.");
        return;
    }

    // Store the editing transaction ID
    editingId = id;

    // Load existing values into the form
    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    typeInput.value = transaction.type;
    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;
    statusInput.value = transaction.status;

    // Change button text
    submitButton.textContent = "Update Transaction";
    cancelEditButton.hidden = false;

    // Scroll to the form
    transactionForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    descriptionInput.focus();
}

/* =========================
   Reset Editing Mode
========================= */

function resetEditingMode() {

    editingId = null;

    transactionForm.reset();

    dateInput.value = getTodayDate();

    submitButton.textContent = "+ Add Transaction";
    cancelEditButton.hidden = true;
}



/* =========================
   Search and Filter
========================= */

function getFilteredTransactions() {

    // Collect search and filter values
    const searchTerm =
        searchInput.value.trim().toLowerCase();

    const selectedType = filterType.value;

    const selectedMonth = filterMonth.value;

    // Filter transactions
    return transactions.filter(function(transaction) {

        // Search by description or category
        const matchesSearch =
            transaction.description
                .toLowerCase()
                .includes(searchTerm) ||

            transaction.category
                .toLowerCase()
                .includes(searchTerm);

        // Filter by transaction type
        const matchesType =
            selectedType === "all" ||
            transaction.type === selectedType;

        // Filter by month
        const matchesMonth =
            selectedMonth === "" ||
            transaction.date.startsWith(selectedMonth);

        // All conditions must match
        return matchesSearch &&
               matchesType &&
               matchesMonth;
    });
}

/* =========================
   Filter Event Listeners
========================= */

// Search while typing
searchInput.addEventListener("input", function() {
    displayTransactions();
});

// Filter by income or expense
filterType.addEventListener("change", function() {
    displayTransactions();
});

// Filter by selected month
filterMonth.addEventListener("change", function() {
    displayTransactions();
});


/* =========================
   Cancel Edit Event
========================= */

cancelEditButton.addEventListener("click", function() {
    resetEditingMode();
});