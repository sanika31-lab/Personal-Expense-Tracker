
const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("./database");
const jwt = require("jsonwebtoken");

const router = express.Router();


// ======================================
// 1. USER REGISTRATION
// ======================================

router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        db.run(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            [name.trim(), email.trim().toLowerCase(), hashedPassword],
            function(error) {
                if (error) {
                    if (error.message.includes("UNIQUE")) {
                        return res.status(409).json({
                            message: "Email already registered"
                        });
                    }

                    return res.status(500).json({
                        message: "Registration failed"
                    });
                }

                res.status(201).json({
                    message: "Registration successful!",
                    userId: this.lastID
                });
            }
        );

    } catch (error) {
        console.error("Registration error:", error.message);

        res.status(500).json({
            message: "Something went wrong"
        });
    }
});


// ======================================
// 2. USER LOGIN
// ======================================

router.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Please enter email and password"
        });
    }

    db.get(
        "SELECT * FROM users WHERE email = ?",
        [email.trim().toLowerCase()],
        async (error, user) => {

            if (error) {
                return res.status(500).json({
                    message: "Login failed"
                });
            }

            if (!user) {
                return res.status(401).json({
                    message: "Invalid email or password"
                });
            }

            try {
                const isPasswordCorrect = await bcrypt.compare(
                    password,
                    user.password
                );

                if (!isPasswordCorrect) {
                    return res.status(401).json({
                        message: "Invalid email or password"
                    });
                }

                const token = jwt.sign(
                    { userId: user.id },
                    process.env.JWT_SECRET,
                    { expiresIn: "1d" }
                );

                // Check whether user has saved income settings before
                db.get(
                    `SELECT id FROM incomes
                     WHERE user_id = ?
                     LIMIT 1`,
                    [user.id],
                    (incomeError, savedIncome) => {

                        if (incomeError) {
                            console.error(
                                "Setup status error:",
                                incomeError.message
                            );

                            return res.status(500).json({
                                message: "Unable to check account setup"
                            });
                        }

                        res.json({
                            message: "Login successful!",
                            token: token,
                            userId: user.id,
                            name: user.name,
                            email: user.email,
                            setupCompleted: Boolean(savedIncome)
                        });
                    }
                );

            } catch (error) {
                console.error("Login error:", error.message);

                return res.status(500).json({
                    message: "Login failed"
                });
            }
        }
    );
});


module.exports = router;
