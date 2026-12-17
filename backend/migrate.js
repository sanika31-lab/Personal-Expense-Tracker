
require("dotenv").config({ path: __dirname + "/.env" });

const sqlite3 = require("sqlite3").verbose();
const { Pool } = require("pg");
const path = require("path");
const fs = require("fs");

const dbPath = path.join(__dirname, "expense_tracker.db");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

const source = new sqlite3.Database(dbPath);

function getRows(table) {
    return new Promise((resolve, reject) => {
        source.all(`SELECT * FROM ${table}`, (error, rows) => {
            if (error) reject(error);
            else resolve(rows);
        });
    });
}

const tables = {
    users: ["id", "name", "email", "password"],
    incomes: [
        "id", "user_id", "amount", "month", "year",
        "created_at", "salary", "other_income"
    ],
    budgets: [
        "id", "user_id", "amount", "month", "year", "created_at"
    ],
    transactions: [
        "id", "user_id", "name", "category",
        "amount", "type", "date", "created_at"
    ]
};

async function migrate() {
    if (!fs.existsSync(dbPath)) {
        throw new Error("SQLite database file not found!");
    }

    if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL is missing from .env");
    }

    const data = {};

    for (const table of Object.keys(tables)) {
        data[table] = await getRows(table);
        console.log(`${table}: ${data[table].length} records found`);
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        for (const table of Object.keys(tables)) {
            const result = await client.query(
                `SELECT COUNT(*) FROM ${table}`
            );

            if (Number(result.rows[0].count) > 0) {
                throw new Error(
                    `Target table ${table} is not empty. Migration stopped safely.`
                );
            }
        }

        for (const [table, columns] of Object.entries(tables)) {
            for (const row of data[table]) {
                const placeholders = columns
                    .map((_, index) => `$${index + 1}`)
                    .join(", ");

                const values = columns.map(column => row[column]);

                await client.query(
                    `INSERT INTO ${table}
                    (${columns.join(", ")})
                    VALUES (${placeholders})`,
                    values
                );
            }

            console.log(`${table}: copied successfully`);
        }

        for (const table of Object.keys(tables)) {
            await client.query(
                `SELECT setval(
                    pg_get_serial_sequence('${table}', 'id'),
                    COALESCE(MAX(id), 1),
                    MAX(id) IS NOT NULL
                ) FROM ${table}`
            );
        }

        await client.query("COMMIT");
        console.log("Migration completed successfully!");

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
}

migrate()
    .catch(error => {
        console.error("Migration failed:", error.message);
    })
    .finally(async () => {
        source.close();
        await pool.end();
    });
