
const express = require("express");
console.log("TRANSACTIONS FILE LOADED");
const db = require("./database");
const verifyToken = require("./middleware");
const router = express.Router();

// Add new transaction
router.post("/add", verifyToken, (req, res) => {
    const { name, category, amount, type, date } = req.body;
const userId = req.userId;
    if (!userId || !name || !category || !amount || !type || !date) {
        return res.status(400).json({
            message: "Please fill all transaction fields"
        });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
        return res.status(400).json({
            message: "Please enter a valid amount"
        });
    }

    if (!["income", "expense"].includes(type)) {
        return res.status(400).json({
            message: "Invalid transaction type"
        });
    }

    db.run(
        `INSERT INTO transactions
        (user_id, name, category, amount, type, date)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, name, category, amount, type, date],
        function(error) {
            if (error) {
                console.error("Transaction save error:", error.message);
                return res.status(500).json({
                    message: "Unable to save transaction"
                });
            }

            res.status(201).json({
                message: "Transaction saved successfully!",
                transactionId: this.lastID
            });
        }
    );
});

// Get user's transactions
router.get("/", verifyToken, (req, res) => {
    const userId = req.userId;

    db.all(
        `SELECT * FROM transactions
         WHERE user_id = ?
         ORDER BY date DESC, id DESC`,
        [userId],
        (error, rows) => {
            if (error) {
                console.error("Transaction fetch error:", error.message);
                return res.status(500).json({
                    message: "Unable to fetch transactions"
                });
            }

            res.json(rows);
        }
    );
});

// Delete user's transaction
router.delete("/:id", verifyToken, (req, res) => {
    const { id } = req.params;
const userId = req.userId;

    db.run(
        `DELETE FROM transactions
         WHERE id = ? AND user_id = ?`,
        [id, userId],
        function(error) {
            if (error) {
                return res.status(500).json({
                    message: "Unable to delete transaction"
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    message: "Transaction not found"
                });
            }

            res.json({
                message: "Transaction deleted successfully!"
            });
        }
    );
});

module.exports = router;
