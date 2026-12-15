alert("Register JavaScript Loaded!");
const form = document.getElementById("registerForm");

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        alert("Passwords do not match");
        return;
    }

    if (password.length < 8) {
        alert("Password must contain at least 8 characters");
        return;
    }

    try {
        const result = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await result.json();

        if (!result.ok) {
            alert(data.message);
            return;
        }

        alert("Registration successful");
        window.location.href = "login.html";

    } catch {
        alert("Server connection failed");
    }
});