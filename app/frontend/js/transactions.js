
// ======================================================
// SPENDWISE - TRANSACTIONS MODULE
// ======================================================


// ---------------- AUTHENTICATION ----------------

const token = getToken();

if (!token) {
    window.location.href = "login.html";
}

const user = JSON.parse(
    localStorage.getItem("spendwise_user") || "null"
);

if (user) {
    document.getElementById("userName").textContent = user.name;
    document.getElementById("userAvatar").textContent =
        user.name.charAt(0).toUpperCase();
}


// ---------------- STATE ----------------

let currentPage = 1;
const pageSize = 10;

let editingTransactionId = null;


// ---------------- ELEMENTS ----------------

const tableBody = document.getElementById("transactionTableBody");
const messageBox = document.getElementById("transactionMessage");
const modal = document.getElementById("transactionModal");
const transactionForm = document.getElementById("transactionForm");
const saveButton = document.getElementById("saveBtn");


// ---------------- HELPERS ----------------

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(Number(amount || 0));
}


function showTransactionMessage(message) {
    messageBox.textContent = message;
}


function clearTransactionMessage() {
    messageBox.textContent = "";
}


// ---------------- LOAD TRANSACTIONS ----------------

async function loadTransactions() {

    clearTransactionMessage();

    tableBody.innerHTML = `
        <tr>
            <td colspan="6" class="empty-table">
                Loading transactions...
            </td>
        </tr>
    `;

    const params = new URLSearchParams();

    params.set("skip", (currentPage - 1) * pageSize);
    params.set("limit", pageSize);

    const type = document.getElementById("typeFilter").value;
    const category = document.getElementById("categoryFilter").value.trim();
    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;

    if (type) params.set("transaction_type", type);
    if (category) params.set("category", category);
    if (startDate) params.set("start_date", startDate);
    if (endDate) params.set("end_date", endDate);

    try {

        const transactions = await apiRequest(
            `/api/transactions/?${params.toString()}`
        );

        renderTransactions(transactions);

        document.getElementById("pageInfo").textContent =
            `Page ${currentPage}`;

        document.getElementById("previousBtn").disabled =
            currentPage === 1;

        document.getElementById("nextBtn").disabled =
            transactions.length < pageSize;

    } catch (error) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-table">
                    Unable to load transactions.
                </td>
            </tr>
        `;

        showTransactionMessage(error.message);

    }
}


// ---------------- DISPLAY TRANSACTIONS ----------------

function renderTransactions(transactions) {

    tableBody.innerHTML = "";

    if (transactions.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-table">
                    No transactions found.
                </td>
            </tr>
        `;

        return;
    }

    transactions.forEach(transaction => {

        const row = document.createElement("tr");

        const isIncome =
            transaction.transaction_type === "income";


        // TITLE

        const titleCell = document.createElement("td");
        titleCell.textContent = transaction.title;


        // CATEGORY

        const categoryCell = document.createElement("td");
        categoryCell.textContent = transaction.category;


        // DATE

        const dateCell = document.createElement("td");
        dateCell.textContent = transaction.transaction_date;


        // TYPE

        const typeCell = document.createElement("td");

        const badge = document.createElement("span");

        badge.className = isIncome
            ? "type-badge income-badge"
            : "type-badge expense-badge";

        badge.textContent = isIncome ? "Income" : "Expense";

        typeCell.appendChild(badge);


        // AMOUNT

        const amountCell = document.createElement("td");

        amountCell.className = isIncome
            ? "income-amount"
            : "expense-amount";

        amountCell.textContent =
            `${isIncome ? "+" : "-"}${formatCurrency(transaction.amount)}`;


        // ACTIONS

        const actionCell = document.createElement("td");

        const actions = document.createElement("div");
        actions.className = "action-buttons";


        // EDIT BUTTON

        const editButton = document.createElement("button");

        editButton.className = "edit-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            openEditModal(transaction);
        });


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });


        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        actionCell.appendChild(actions);


        // ADD CELLS TO ROW

        row.appendChild(titleCell);
        row.appendChild(categoryCell);
        row.appendChild(dateCell);
        row.appendChild(typeCell);
        row.appendChild(amountCell);
        row.appendChild(actionCell);

        tableBody.appendChild(row);

    });

}


// ---------------- PAGINATION ----------------

document.getElementById("previousBtn").addEventListener("click", () => {

    if (currentPage > 1) {
        currentPage--;
        loadTransactions();
    }

});


document.getElementById("nextBtn").addEventListener("click", () => {

    currentPage++;
    loadTransactions();

});


// ---------------- FILTERS ----------------

document.getElementById("filterBtn").addEventListener("click", () => {

    const startDate = document.getElementById("startDate").value;
    const endDate = document.getElementById("endDate").value;

    if (startDate && endDate && startDate > endDate) {

        showTransactionMessage(
            "Start date cannot be later than end date."
        );

        return;
    }

    currentPage = 1;

    loadTransactions();

});


document.getElementById("resetFilterBtn").addEventListener("click", () => {

    document.getElementById("typeFilter").value = "";
    document.getElementById("categoryFilter").value = "";
    document.getElementById("startDate").value = "";
    document.getElementById("endDate").value = "";

    currentPage = 1;

    loadTransactions();

});


// ---------------- OPEN ADD MODAL ----------------

document.getElementById("addTransactionBtn").addEventListener("click", () => {

    transactionForm.reset();

    editingTransactionId = null;

    document.getElementById("modalTitle").textContent =
        "Add Transaction";

    saveButton.textContent = "Save Transaction";

    document.getElementById("transactionDate").value =
        new Date().toISOString().split("T")[0];

    clearTransactionMessage();

    modal.classList.add("show");

});


// ---------------- CLOSE MODAL ----------------

function closeTransactionModal() {

    modal.classList.remove("show");

    transactionForm.reset();

    editingTransactionId = null;

}


document.getElementById("closeModalBtn").addEventListener(
    "click",
    closeTransactionModal
);


document.getElementById("cancelBtn").addEventListener(
    "click",
    closeTransactionModal
);


// ---------------- CREATE / UPDATE TRANSACTION ----------------

transactionForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const transactionData = {

        title: document.getElementById("title").value.trim(),

        amount: Number(
            document.getElementById("amount").value
        ),

        category: document.getElementById("category").value.trim(),

        transaction_type:
            document.getElementById("transactionType").value,

        transaction_date:
            document.getElementById("transactionDate").value,

        description:
            document.getElementById("description").value.trim() || null

    };


    try {

        saveButton.disabled = true;

        saveButton.textContent = "Saving...";


        if (editingTransactionId === null) {

            // CREATE

            await apiRequest("/api/transactions/", {

                method: "POST",

                body: JSON.stringify(transactionData)

            });

            showTransactionMessage(
                "Transaction added successfully!"
            );

        } else {

            // UPDATE

            await apiRequest(
                `/api/transactions/${editingTransactionId}`,
                {
                    method: "PATCH",
                    body: JSON.stringify(transactionData)
                }
            );

            showTransactionMessage(
                "Transaction updated successfully!"
            );

        }


        closeTransactionModal();

        currentPage = 1;

        await loadTransactions();

        showTransactionMessage(
            editingTransactionId === null
                ? "Transaction saved successfully!"
                : "Transaction updated successfully!"
        );


    } catch (error) {

        showTransactionMessage(error.message);

    } finally {

        saveButton.disabled = false;

        saveButton.textContent =
            editingTransactionId === null
                ? "Save Transaction"
                : "Update Transaction";

    }

});


// ---------------- EDIT TRANSACTION ----------------

function openEditModal(transaction) {

    editingTransactionId = transaction.id;

    document.getElementById("modalTitle").textContent =
        "Edit Transaction";

    saveButton.textContent = "Update Transaction";


    document.getElementById("title").value =
        transaction.title;

    document.getElementById("amount").value =
        transaction.amount;

    document.getElementById("category").value =
        transaction.category;

    document.getElementById("transactionType").value =
        transaction.transaction_type;

    document.getElementById("transactionDate").value =
        transaction.transaction_date;

    document.getElementById("description").value =
        transaction.description || "";


    clearTransactionMessage();

    modal.classList.add("show");

}


// ---------------- DELETE TRANSACTION ----------------

async function deleteTransaction(transactionId) {

    const confirmed = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) {
        return;
    }

    try {

        await apiRequest(
            `/api/transactions/${transactionId}`,
            {
                method: "DELETE"
            }
        );

        showTransactionMessage(
            "Transaction deleted successfully!"
        );

        await loadTransactions();

    } catch (error) {

        showTransactionMessage(error.message);

    }

}


// ---------------- INITIAL LOAD ----------------

loadTransactions();
