
const express = require("express");
require("dotenv").config();
const path = require("path");

const authRoutes = require("./auth");
const incomeRoutes = require("./income");
const transactionRoutes = require("./transactions");

const app = express();
const frontendPath = path.join(__dirname, "..");

app.use(express.json());

app.use((req, res, next) => {
    console.log("REQUEST:", req.method, req.url);
    next();
});

// API routes
app.use("/api/auth", authRoutes);

app.use("/api/income", incomeRoutes);
app.use("/api/transactions", transactionRoutes);


// Frontend pages
app.get("/", (req, res) => {
    res.sendFile(path.join(frontendPath, "login.html"));
});

app.get("/login.html", (req, res) => {
    res.sendFile(path.join(frontendPath, "login.html"));
});

app.get("/register.html", (req, res) => {
    res.sendFile(path.join(frontendPath, "register.html"));
});

app.get("/index.html", (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});

// Frontend files
app.use(express.static(frontendPath));

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
