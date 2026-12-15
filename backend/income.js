
const express = require("express");
const db = require("./database");

const router = express.Router();

// Save monthly income
router.post("/add", (req, res) => {
    const { userId, amount, month, year } = req.body;

    if (!userId || !amount || !month || !year) {
        return res.status(400).json({
            message: "Please fill all fields"
        });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({
            message: "Please enter a valid income amount"
        });
    }

    db.run(
        `INSERT INTO incomes (user_id, amount, month, year)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id, month, year)
         DO UPDATE SET amount = excluded.amount`,
        [userId, amount, month, year],
        function(error) {
            if (error) {
                console.error("Income save error:", error.message);
                console.log("Income API reached database.");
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

// Save monthly budget
router.post("/budget", (req, res) => {
    const { userId, amount, month, year } = req.body;

    if (!userId || !amount || !month || !year) {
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
// Get monthly budget
router.get("/budget/:userId/:month/:year", (req, res) => {
    const { userId, month, year } = req.params;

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
// Get monthly income
router.get("/:userId/:month/:year", (req, res) => {
    const { userId, month, year } = req.params;

    db.get(
        `SELECT amount, month, year
         FROM incomes
         WHERE user_id = ? AND month = ? AND year = ?`,
        [userId, month, year],
        (error, income) => {
            if (error) {
                return res.status(500).json({
                    message: "Unable to fetch income"
                });
            }

            res.json(income || { amount: 0 });
        }
    );
});

module.exports = router;
