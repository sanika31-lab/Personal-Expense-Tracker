
const express = require("express");
const { db } = require("./database");
const verifyToken = require("./middleware");

const router = express.Router();

// ADD TRANSACTION
router.post("/add", verifyToken, async (req, res) => {
    try {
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

        const result = await db.query(
            `INSERT INTO transactions
            (user_id, name, category, amount, type, date)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id`,
            [userId, name, category, amount, type, date]
        );

        res.status(201).json({
            message: "Transaction saved successfully!",
            transactionId: result.rows[0].id
        });

    } catch (error) {
        console.error("Transaction save error:", error.message);
        res.status(500).json({
            message: "Unable to save transaction"
        });
    }
});

// GET USER TRANSACTIONS
router.get("/", verifyToken, async (req, res) => {
    try {
        const result = await db.query(
            `SELECT * FROM transactions
             WHERE user_id = $1
             ORDER BY date DESC, id DESC`,
            [req.userId]
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Transaction fetch error:", error.message);
        res.status(500).json({
            message: "Unable to fetch transactions"
        });
    }
});

// DELETE USER TRANSACTION
router.delete("/:id", verifyToken, async (req, res) => {
    try {
        const result = await db.query(
            `DELETE FROM transactions
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [req.params.id, req.userId]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Transaction not found"
            });
        }

        res.json({
            message: "Transaction deleted successfully!"
        });

    } catch (error) {
        console.error("Transaction delete error:", error.message);
        res.status(500).json({
            message: "Unable to delete transaction"
        });
    }
});

module.exports = router;
