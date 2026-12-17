
const express = require("express");
const { db } = require("./database");
const verifyToken = require("./middleware");

const router = express.Router();

// SAVE MONTHLY INCOME
router.post("/add", verifyToken, async (req, res) => {
    try {
        const { salary, otherIncome, month, year } = req.body;
        const userId = req.userId;

        const salaryAmount = Number(salary);
        const otherIncomeAmount = Number(otherIncome);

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

        await db.query(
            `INSERT INTO incomes
            (user_id, amount, salary, other_income, month, year)
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT(user_id, month, year)
            DO UPDATE SET
                amount = EXCLUDED.amount,
                salary = EXCLUDED.salary,
                other_income = EXCLUDED.other_income`,
            [
                userId,
                salaryAmount + otherIncomeAmount,
                salaryAmount,
                otherIncomeAmount,
                month,
                year
            ]
        );

        res.json({ message: "Income saved successfully!" });

    } catch (error) {
        console.error("Income save error:", error.message);
        res.status(500).json({ message: "Unable to save income" });
    }
});

// SAVE MONTHLY BUDGET
router.post("/budget", verifyToken, async (req, res) => {
    try {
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

        await db.query(
            `INSERT INTO budgets (user_id, amount, month, year)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT(user_id, month, year)
             DO UPDATE SET amount = EXCLUDED.amount`,
            [userId, amount, month, year]
        );

        res.json({
            message: "Monthly budget saved successfully!"
        });

    } catch (error) {
        console.error("Budget save error:", error.message);
        res.status(500).json({
            message: "Unable to save budget"
        });
    }
});

// GET MONTHLY BUDGET
router.get("/budget/:month/:year", verifyToken, async (req, res) => {
    try {
        const { month, year } = req.params;
        const userId = req.userId;

        const result = await db.query(
            `SELECT amount, month, year
             FROM budgets
             WHERE user_id = $1 AND month = $2 AND year = $3`,
            [userId, month, year]
        );

        res.json(result.rows[0] || { amount: 0 });

    } catch (error) {
        console.error("Budget fetch error:", error.message);
        res.status(500).json({
            message: "Unable to fetch budget"
        });
    }
});

// GET MONTHLY INCOME
router.get("/:month/:year", verifyToken, async (req, res) => {
    try {
        const { month, year } = req.params;
        const userId = req.userId;

        const result = await db.query(
            `SELECT amount, salary, other_income, month, year
             FROM incomes
             WHERE user_id = $1 AND month = $2 AND year = $3`,
            [userId, month, year]
        );

        res.json(result.rows[0] || {
            amount: 0,
            salary: 0,
            other_income: 0
        });

    } catch (error) {
        console.error("Income fetch error:", error.message);
        res.status(500).json({
            message: "Unable to fetch income"
        });
    }
});

module.exports = router;
