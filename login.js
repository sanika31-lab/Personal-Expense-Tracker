
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const message = document.getElementById("loginMessage");

    if (!loginForm || !emailInput || !passwordInput || !message) {
        console.error("Login form elements are missing.");
        return;
    }

    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        message.textContent = "";

        if (!email || !password) {
            message.textContent = "Please enter email and password.";
            return;
        }

        const loginButton = loginForm.querySelector(
            'button[type="submit"]'
        );

        try {
            loginButton.disabled = true;
            loginButton.textContent = "Logging in...";

            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent =
                    data.message || "Invalid email or password.";
                return;
            }

            if (
                !data.userId ||
                !data.name ||
                !data.email ||
                !data.token ||
                typeof data.setupCompleted !== "boolean"
            ) {
                message.textContent =
                    "Invalid server response. Please try again.";
                return;
            }

            // Save login details
            localStorage.setItem("userId", data.userId);
            localStorage.setItem("userName", data.name);
            localStorage.setItem("userEmail", data.email);
            localStorage.setItem("token", data.token);

            // Redirect based on setup status
            if (data.setupCompleted) {
                window.location.assign("index.html");
            } else {
                window.location.assign("income.html");
            }

        } catch (error) {
            console.error("Login error:", error);

            message.textContent =
                "Unable to connect to server. Please try again.";

        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "Login";
        }
    });
});
