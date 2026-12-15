
// ======================================
// 1. INITIAL DATA
// ======================================

let monthlyBudget = 8000;
let databaseMonthlyIncome = 0;

let transactions = [];


// ======================================
// 2. GET HTML ELEMENTS
// ======================================

const totalIncomeElement =
    document.getElementById("totalIncome");

const totalExpenseElement =
    document.getElementById("totalExpense");

const remainingBalanceElement =
    document.getElementById("remainingBalance");

const transactionList =
    document.getElementById("transactionList");

const filterType =
    document.getElementById("filterType");

const modal =
    document.getElementById("transactionModal");

const transactionForm =
    document.getElementById("transactionForm");


// ======================================
// 3. CHART VARIABLE
// ======================================

let expenseChart = null;


// ======================================
// 4. FORMAT CURRENCY
// ======================================

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);
}


// ======================================
// 5. GET CURRENT MONTH
// ======================================

function getCurrentMonth() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    return `${year}-${month}`;
}


// ======================================
// 6. UPDATE EXPENSE CHART
// ======================================

function updateExpenseChart() {

    const chartCanvas =
        document.getElementById("expenseChart");

    if (!chartCanvas) {
        console.error("Chart canvas not found!");
        return;
    }

    if (typeof Chart === "undefined") {
        console.error(
            "Chart.js could not load. Check your internet connection."
        );
        return;
    }

    const currentMonth = getCurrentMonth();

    // Get current month's expenses
    const monthlyExpenses = transactions.filter(item =>
        item.type === "expense" &&
        item.date.startsWith(currentMonth)
    );

    // Calculate category-wise expenses
    const categoryTotals = {};

    monthlyExpenses.forEach(item => {

        if (!categoryTotals[item.category]) {
            categoryTotals[item.category] = 0;
        }

        categoryTotals[item.category] += item.amount;

    });

    const categories = Object.keys(categoryTotals);

    const amounts = Object.values(categoryTotals);

    // Display a zero-value chart when no expenses exist
    const chartLabels = categories.length > 0
        ? categories
        : ["No expenses"];

    const chartData = amounts.length > 0
        ? amounts
        : [0];

    // Create chart if it does not exist
    if (expenseChart === null) {

        expenseChart = new Chart(chartCanvas, {

            type: "bar",

            data: {
                labels: chartLabels,

                datasets: [{
                    label: "Expenses",
                    data: chartData,

                    backgroundColor: [
                        "#16a36a",
                        "#e45c4c",
                        "#4f86c6",
                        "#e5a443",
                        "#8e70c9",
                        "#50a6a6"
                    ],

                    borderRadius: 7,
                    borderSkipped: false
                }]
            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        display: false
                    },

                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return formatCurrency(
                                    context.raw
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
                                return "₹" + value;
                            }
                        }
                    },

                    x: {
                        grid: {
                            display: false
                        }
                    }

                }

            }

        });

    } else {

        // Update existing chart
        expenseChart.data.labels = chartLabels;

        expenseChart.data.datasets[0].data = chartData;

        expenseChart.update();

    }

}


// ======================================
// 7. UPDATE DASHBOARD
// ======================================

function updateDashboard() {

    const currentMonth = getCurrentMonth();

    const monthlyTransactions = transactions.filter(
        transaction =>
            transaction.date.startsWith(currentMonth)
    );

    const totalIncome = databaseMonthlyIncome +
    monthlyTransactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = monthlyTransactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = totalIncome - totalExpense;

    totalIncomeElement.textContent =
        formatCurrency(totalIncome);

    totalExpenseElement.textContent =
        formatCurrency(totalExpense);

    remainingBalanceElement.textContent =
        formatCurrency(balance);


    // Update budget information

    document.getElementById("monthlyBudget").textContent =
        formatCurrency(monthlyBudget);

    document.getElementById("budgetSpent").textContent =
        formatCurrency(totalExpense);

    const remainingBudget =
        monthlyBudget - totalExpense;

    document.getElementById("budgetRemaining").textContent =
        formatCurrency(Math.max(remainingBudget, 0)) +
        " remaining";

    const progress = monthlyBudget > 0
        ? (totalExpense / monthlyBudget) * 100
        : 0;

    const progressElement =
        document.getElementById("budgetProgress");

    progressElement.style.width =
        Math.min(progress, 100) + "%";

    progressElement.style.background =
        progress > 100 ? "#e45c4c" : "#16a36a";

    if (remainingBudget < 0) {

        document.getElementById("budgetRemaining").textContent =
            formatCurrency(Math.abs(remainingBudget)) +
            " over budget";

    }

    // Update the chart whenever dashboard updates
    updateExpenseChart();

}


// ======================================
// 8. DISPLAY TRANSACTIONS
// ======================================

function displayTransactions() {

    const selectedType = filterType.value;

    const filteredTransactions = transactions
        .filter(item =>
            selectedType === "all" ||
            item.type === selectedType
        )
        .sort((a, b) => b.date.localeCompare(a.date));

    transactionList.innerHTML = "";

    if (filteredTransactions.length === 0) {

        transactionList.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center;">
                    No transactions found.
                </td>
            </tr>
        `;

        return;
    }

    filteredTransactions.forEach(item => {

        const row = document.createElement("tr");

        const amountClass =
            item.type === "income"
                ? "amount-income"
                : "amount-expense";

        const sign =
            item.type === "income" ? "+" : "-";

        const formattedDate = new Date(
            item.date + "T00:00:00"
        ).toLocaleDateString("en-IN");

        row.innerHTML = `
            <td>${escapeHTML(item.name)}</td>
            <td>${escapeHTML(item.category)}</td>
            <td>${formattedDate}</td>
            <td class="${amountClass}">
                ${sign}${formatCurrency(item.amount)}
            </td>
            <td>
                <button class="delete-button"
                    data-id="${item.id}">
                    Delete
                </button>
            </td>
        `;

        transactionList.appendChild(row);

    });

}


// ======================================
// 9. ESCAPE USER INPUT
// ======================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);

}


// ======================================
// 10. ADD NEW TRANSACTION
// ======================================

// ======================================
// 10. ADD NEW TRANSACTION
// ======================================

transactionForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name =
        document.getElementById("transactionName").value.trim();

    const amount = Number(
        document.getElementById("transactionAmount").value
    );

    const category =
        document.getElementById("transactionCategory").value;

    const type =
        document.getElementById("transactionType").value;

    const date =
        document.getElementById("transactionDate").value;

    const userId = localStorage.getItem("userId");

    if (!userId) {
        alert("Please login first.");
        window.location.href = "login.html";
        return;
    }

    if (!name || !Number.isFinite(amount) || amount <= 0 || !date) {
        alert("Please enter valid transaction details.");
        return;
    }

    try {

        const response = await fetch("/api/transactions/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId: Number(userId),
                name,
                category,
                amount,
                type,
                date
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to add transaction.");
            return;
        }

        await loadTransactions();

        transactionForm.reset();
        setDefaultDate();
        modal.classList.remove("show");

        alert("Transaction added successfully!");

    } catch (error) {
        console.error("Add transaction error:", error);
        alert("Server connection failed.");
    }

});

// ======================================
// 11. DELETE TRANSACTION
// ======================================

// ======================================
// 11. DELETE TRANSACTION
// ======================================

transactionList.addEventListener("click", async function(event) {

    if (!event.target.classList.contains("delete-button")) {
        return;
    }

    const transactionId = Number(event.target.dataset.id);
    const userId = localStorage.getItem("userId");

    const confirmed = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    try {

        const response = await fetch(
            `/api/transactions/${transactionId}/${userId}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Unable to delete transaction.");
            return;
        }

        await loadTransactions();

        alert("Transaction deleted successfully!");

    } catch (error) {
        console.error("Delete transaction error:", error);
        alert("Server connection failed.");
    }

});

// ======================================
// 12. FILTER TRANSACTIONS
// ======================================

filterType.addEventListener("change", function() {

    displayTransactions();

});


// ======================================
// 13. OPEN AND CLOSE MODAL
// ======================================

document.getElementById("openModal")
    .addEventListener("click", function() {

        modal.classList.add("show");

        setDefaultDate();

    });


document.getElementById("closeModal")
    .addEventListener("click", function() {

        modal.classList.remove("show");

    });


modal.addEventListener("click", function(event) {

    if (event.target === modal) {

        modal.classList.remove("show");

    }

});


// ======================================
// 14. SET DEFAULT DATE
// ======================================

function setDefaultDate() {

    const today = new Date();

    const localDate = new Date(
        today.getTime() -
        today.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);

    document.getElementById("transactionDate").value =
        localDate;

}

// ======================================
// 15. FETCH INCOME AND BUDGET FROM DATABASE
// ======================================

async function loadFinancialData() {

    const userId = localStorage.getItem("userId");

    if (!userId) {
        window.location.href = "login.html";
        return;
    }

    const today = new Date();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();

    try {
        const incomeResponse = await fetch(
            `/api/income/${userId}/${month}/${year}`
        );

        const budgetResponse = await fetch(
            `/api/income/budget/${userId}/${month}/${year}`
        );

        if (!incomeResponse.ok || !budgetResponse.ok) {
            throw new Error("Unable to load financial data");
        }

        const incomeData = await incomeResponse.json();
        const budgetData = await budgetResponse.json();

        // Update monthly budget variable
        monthlyBudget = Number(budgetData.amount) || 0;

        // Store saved income from database
databaseMonthlyIncome = Number(incomeData.amount) || 0;

        // Update dashboard
        updateDashboard();

    } catch (error) {
        console.error("Financial data loading error:", error);
    }
}
// ======================================
// 16. FETCH TRANSACTIONS FROM DATABASE
// ======================================

async function loadTransactions() {

    const userId = localStorage.getItem("userId");

    if (!userId) {
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(
            `/api/transactions/${userId}`
        );

        if (!response.ok) {
            throw new Error("Unable to load transactions");
        }

        const data = await response.json();

        transactions = data.map(item => ({
            id: item.id,
            name: item.name,
            category: item.category,
            amount: Number(item.amount),
            type: item.type,
            date: item.date
        }));

        updateDashboard();
        displayTransactions();

    } catch (error) {
        console.error("Transaction loading error:", error);
        alert("Unable to load transactions from database.");
    }
}

// ======================================
// 15. INITIALIZE APPLICATION
// ======================================

updateDashboard();

displayTransactions();

setDefaultDate();

console.log("PennyTrack dashboard is running!");

const userName = localStorage.getItem("userName");
const welcomeUser = document.getElementById("welcomeUser");

if (welcomeUser && userName) {
    welcomeUser.textContent = "Welcome, " + userName + "!";
}
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
        localStorage.clear();
        window.location.href = "login.html";
    });
}
loadFinancialData();
loadTransactions();