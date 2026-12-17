
const express = require("express");
const db = require("./database");
const verifyToken = require("./middleware");

const router = express.Router();


// ======================================
// 1. SAVE MONTHLY INCOME
// ======================================

router.post("/add", verifyToken, (req, res) => {
    const { salary, otherIncome, month, year } = req.body;
    const userId = req.userId;

    const salaryAmount = Number(salary);
    const otherIncomeAmount = Number(otherIncome);
    const totalAmount = salaryAmount + otherIncomeAmount;

    if (
        salary === undefined ||
        otherIncome === undefined ||
        !month ||
        !year
    ) {
        return res.status(400).json({
            message: "Please fill all income fields"
        });
    }

    if (
        !Number.isFinite(salaryAmount) ||
        salaryAmount <= 0 ||
        !Number.isFinite(otherIncomeAmount) ||
        otherIncomeAmount < 0
    ) {
        return res.status(400).json({
            message: "Please enter valid income amounts"
        });
    }

    db.run(
        `INSERT INTO incomes
        (user_id, amount, salary, other_income, month, year)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id, month, year)
        DO UPDATE SET
            amount = excluded.amount,
            salary = excluded.salary,
            other_income = excluded.other_income`,
        [
            userId,
            totalAmount,
            salaryAmount,
            otherIncomeAmount,
            month,
            year
        ],
        function(error) {
            if (error) {
                console.error("Income save error:", error.message);

                return res.status(500).json({
                    message: "Unable to save income"
                });
            }

            res.status(200).json({
                message: "Income saved successfully!"
            });
        }
    );
});


// ======================================
// 2. SAVE MONTHLY BUDGET
// ======================================

router.post("/budget", verifyToken, (req, res) => {
    const { amount, month, year } = req.body;
    const userId = req.userId;

    if (!amount || !month || !year) {
        return res.status(400).json({
            message: "Please fill all budget fields"
        });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({
            message: "Please enter a valid budget amount"
        });
    }

    db.run(
        `INSERT INTO budgets (user_id, amount, month, year)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id, month, year)
         DO UPDATE SET amount = excluded.amount`,
        [userId, amount, month, year],
        function(error) {
            if (error) {
                console.error("Budget save error:", error.message);

                return res.status(500).json({
                    message: "Unable to save budget"
                });
            }

            res.status(200).json({
                message: "Monthly budget saved successfully!"
            });
        }
    );
});


// ======================================
// 3. GET MONTHLY BUDGET
// ======================================

router.get("/budget/:month/:year", verifyToken, (req, res) => {
    const { month, year } = req.params;
    const userId = req.userId;

    db.get(
        `SELECT amount, month, year
         FROM budgets
         WHERE user_id = ? AND month = ? AND year = ?`,
        [userId, month, year],
        (error, budget) => {
            if (error) {
                console.error("Budget fetch error:", error.message);

                return res.status(500).json({
                    message: "Unable to fetch budget"
                });
            }

            res.json(budget || { amount: 0 });
        }
    );
});


// ======================================
// 4. GET MONTHLY INCOME
// ======================================

router.get("/:month/:year", verifyToken, (req, res) => {
    const { month, year } = req.params;
    const userId = req.userId;

    db.get(
        `SELECT amount, salary, other_income, month, year
         FROM incomes
         WHERE user_id = ? AND month = ? AND year = ?`,
        [userId, month, year],
        (error, income) => {
            if (error) {
                console.error("Income fetch error:", error.message);

                return res.status(500).json({
                    message: "Unable to fetch income"
                });
            }

            res.json(income || {
                amount: 0,
                salary: 0,
                other_income: 0
            });
        }
    );
});


module.exports = router;
