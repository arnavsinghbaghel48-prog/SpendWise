
// ======================================================
// SPENDWISE - DASHBOARD MODULE
// ======================================================


// ---------------- AUTHENTICATION ----------------

const token = getToken();

if (!token) {
    window.location.href = "login.html";
}


// ---------------- USER DETAILS ----------------

const user = JSON.parse(
    localStorage.getItem("spendwise_user") || "null"
);

if (user) {
    document.getElementById("userName").textContent = user.name;

    document.getElementById("userAvatar").textContent =
        user.name.charAt(0).toUpperCase();
}


// ---------------- ELEMENTS ----------------

const monthSelect = document.getElementById("monthSelect");
const yearSelect = document.getElementById("yearSelect");

const totalIncomeElement = document.getElementById("totalIncome");
const totalExpenseElement = document.getElementById("totalExpense");
const monthlySavingsElement = document.getElementById("monthlySavings");

const categoryContainer = document.getElementById("categoryContainer");
const dashboardMessage = document.getElementById("dashboardMessage");


// ---------------- CURRENCY FORMAT ----------------

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(Number(amount || 0));

}


// ---------------- MONTH SELECTOR ----------------

const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
];


function populateMonthSelector() {

    months.forEach((month, index) => {

        const option = document.createElement("option");

        option.value = index + 1;
        option.textContent = month;

        monthSelect.appendChild(option);

    });

    const currentMonth = new Date().getMonth() + 1;

    monthSelect.value = currentMonth;

}


// ---------------- YEAR SELECTOR ----------------

function populateYearSelector() {

    const currentYear = new Date().getFullYear();

    for (
        let year = currentYear - 4;
        year <= currentYear + 1;
        year++
    ) {

        const option = document.createElement("option");

        option.value = year;
        option.textContent = year;

        yearSelect.appendChild(option);

    }

    yearSelect.value = currentYear;

}


// ---------------- LOAD DASHBOARD SUMMARY ----------------

async function loadDashboardSummary() {

    dashboardMessage.textContent = "";

    categoryContainer.innerHTML = `
        <p class="empty-message">Loading expenses...</p>
    `;

    const month = monthSelect.value;
    const year = yearSelect.value;

    try {

        const summary = await apiRequest(
            `/api/transactions/summary?month=${month}&year=${year}`
        );


        // TOTAL INCOME

        totalIncomeElement.textContent =
            formatCurrency(summary.total_income);


        // TOTAL EXPENSE

        totalExpenseElement.textContent =
            formatCurrency(summary.total_expense);


        // MONTHLY SAVINGS

        monthlySavingsElement.textContent =
            formatCurrency(summary.monthly_savings);


        // CATEGORY BREAKDOWN

        renderCategoryExpenses(summary.category_expenses);


    } catch (error) {

        categoryContainer.innerHTML = `
            <p class="empty-message">
                Unable to load expense breakdown.
            </p>
        `;

        dashboardMessage.textContent = error.message;

    }

}


// ---------------- CATEGORY EXPENSES ----------------

function renderCategoryExpenses(categories) {

    categoryContainer.innerHTML = "";


    if (!categories || categories.length === 0) {

        categoryContainer.innerHTML = `
            <p class="empty-message">
                No expenses recorded for this month.
            </p>
        `;

        return;

    }


    const maxExpense = Math.max(
        ...categories.map(item => Number(item.total)),
        0
    );


    categories.forEach(item => {

        const categoryRow = document.createElement("div");

        categoryRow.className = "category-item";


        const percentage = maxExpense > 0
            ? (Number(item.total) / maxExpense) * 100
            : 0;


        categoryRow.innerHTML = `
            <div class="category-info">
                <span class="category-name"></span>
                <span class="category-amount"></span>
            </div>

            <div class="category-progress">
                <div class="category-progress-fill"></div>
            </div>
        `;


        categoryRow.querySelector(".category-name").textContent =
            item.category;

        categoryRow.querySelector(".category-amount").textContent =
            formatCurrency(item.total);

        categoryRow.querySelector(".category-progress-fill").style.width =
            `${percentage}%`;


        categoryContainer.appendChild(categoryRow);

    });

}


// ---------------- MONTH / YEAR CHANGE ----------------

monthSelect.addEventListener("change", () => {

    loadDashboardSummary();

});


yearSelect.addEventListener("change", () => {

    loadDashboardSummary();

});


// ---------------- INITIALIZATION ----------------

function initializeDashboard() {

    populateMonthSelector();

    populateYearSelector();

    loadDashboardSummary();

}


initializeDashboard();
