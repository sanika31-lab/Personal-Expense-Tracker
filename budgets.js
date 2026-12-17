
const budgetToken = localStorage.getItem("token");

const budgetInput = document.getElementById("budgetAmount");
const saveButton = document.getElementById("saveBudget");

const now = new Date();
const month = now.getMonth() + 1;
const year = now.getFullYear();

async function loadBudgetData() {
    try {
        const headers = {
            "Authorization": "Bearer " + token
        };

        const [budgetResponse, transactionResponse] = await Promise.all([
            fetch(`/api/income/budget/${month}/${year}`, { headers }),
            fetch("/api/transactions/", { headers })
        ]);

        if (!budgetResponse.ok || !transactionResponse.ok) {
            throw new Error("Unable to load budget data");
        }

        const budgetData = await budgetResponse.json();
        const transactions = await transactionResponse.json();

        const budget = Number(budgetData.amount || 0);

        const expenses = transactions
            .filter(item => {
                const date = new Date(item.date);
                return item.type === "expense" &&
                    date.getMonth() + 1 === month &&
                    date.getFullYear() === year;
            })
            .reduce((total, item) => total + Number(item.amount), 0);

        document.getElementById("budgetAmount").value = budget || "";

        document.getElementById("totalBudget").textContent = budget;
        document.getElementById("totalExpenses").textContent = expenses;
        document.getElementById("remainingBudget").textContent = budget - expenses;
        document.getElementById("budgetAmountDisplay").textContent = budget;

const progress = budget > 0
    ? Math.min((expenses / budget) * 100, 100)
    : 0;

document.getElementById("budgetProgress").style.width = progress + "%";

if (expenses > budget) {
    document.getElementById("budgetProgress").style.background = "#e45c4c";
} else {
    document.getElementById("budgetProgress").style.background = "#16a36a";
}

    } catch (error) {
        console.error(error);
        alert("Unable to load budget data.");
    }
}

saveButton.addEventListener("click", async () => {
    const amount = Number(budgetInput.value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid budget amount.");
        return;
    }

    try {
        const response = await fetch("/api/income/budget", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({ amount, month, year })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to save budget");
        }

        alert("Budget saved successfully!");
        loadBudgetData();

    } catch (error) {
        alert(error.message);
    }
});

loadBudgetData();
