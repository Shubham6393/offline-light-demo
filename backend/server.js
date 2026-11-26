const cors = require("cors");
const express = require("express");
const { Pool } = require("pg");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({
    path: path.join(__dirname, ".env")
});

const app = express();

app.use(express.json());

app.use(cors({
    origin: "null"
}));

const PORT = process.env.PORT || 3001;

// PostgreSQL connection
const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

// Database connection check
pool.on("error", (error) => {
    console.error("Unexpected database error:", error);
});

// Health API
app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.json({
            success: true,
            backend: "Connected",
            database: "Connected"
        });

    } catch (error) {
        res.status(503).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// Get current light status
app.get("/api/light", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT status FROM light_status WHERE id = 1"
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Light record not found"
            });
        }

        res.json({
            success: true,
            status: result.rows[0].status
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch light status"
        });
    }
});

// Update light status
app.post("/api/light", async (req, res) => {
    try {
        const { status } = req.body;

        if (!["ON", "OFF"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status"
            });
        }

        const result = await pool.query(
            `UPDATE light_status
             SET status = $1
             WHERE id = 1
             RETURNING status`,
            [status]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Light record not found"
            });
        }

        res.json({
            success: true,
            status: result.rows[0].status,
            message: `Light turned ${status}`
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to update light status"
        });
    }
});

// Start backend
async function startServer() {
    try {
        await pool.query("SELECT 1");

        console.log("PostgreSQL Connected Successfully");

        app.listen(PORT, "127.0.0.1", () => {
            console.log(`Backend running at http://127.0.0.1:${PORT}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
}

startServer();