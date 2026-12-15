# Personal Expense Tracker

A web-based Personal Expense Tracker that helps users manage their income, expenses, monthly budgets, and financial reports in one place.

## Features

- User Registration and Login
- Personal Dashboard
- Add and Delete Transactions
- Income Management
- Monthly Budget Management
- Expense Tracking by Category
- Interactive Charts and Reports
- Income vs Expenses Comparison
- Download Reports as PDF

## Technologies Used

**Frontend:**
- HTML
- CSS
- JavaScript
- Chart.js

**Backend:**
- Node.js
- Express.js
- SQLite
- bcryptjs

## Project Structure

```text
Personal-Expense-Tracker/
│
├── backend/
│   ├── auth.js
│   ├── database.js
│   ├── income.js
│   ├── transactions.js
│   ├── server.js
│   └── package.json
│
├── index.html
├── login.html
├── register.html
├── income.html
├── reports.html
├── style.css
├── script.js
├── login.js
├── register.js
└── README.md
```

## How to Run the Project

1. Clone this repository.
2. Open the project folder in VS Code.
3. Open the terminal and run:

```bash
cd backend
npm install
node server.js
```

4. Open your browser and visit:

`http://localhost:5000`

## Project Status

Developed as a learning project to practice full-stack web development.

## Author

Sanika

## Screenshots

### Login Page
![Login Page](screenshots/login.png)

### Registration Page
![Registration Page](screenshots/register.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Expense Reports
![Expense Report 1](screenshots/report1.png)

![Expense Report 2](screenshots/report2.png)