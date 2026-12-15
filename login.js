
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

            const response = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                message.textContent =
                    data.message || "Invalid email or password.";
                return;
            }

            if (!data.userId || !data.name || !data.email) {
                message.textContent =
                    "Invalid server response. Please try again.";
                return;
            }

            localStorage.setItem("userId", data.userId);
            localStorage.setItem("userName", data.name);
            localStorage.setItem("userEmail", data.email);

            window.location.assign("index.html");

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
