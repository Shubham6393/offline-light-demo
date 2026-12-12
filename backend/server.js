if (require.main === module) {
  require("dotenv").config();
}
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors({ origin: "null" }));
app.use(express.json());

const PORT = Number(process.env.PORT || 3001);

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || "smart_light_db",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD
});

let server = null;

// Check backend and database connection
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({
      success: true,
      message: "Backend and database connected"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database connection failed"
    });
  }
});

// Get current light status
app.get("/api/light", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT status FROM public.light_status WHERE id = 1"
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Light status row not found"
      });
    }

    res.json({
      success: true,
      status: result.rows[0].status
    });
  } catch (error) {
    console.error("GET light error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch light status"
    });
  }
});

// Update the same database row
app.post("/api/light", async (req, res) => {
  try {
    const { status } = req.body;

    if (!["ON", "OFF"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be ON or OFF"
      });
    }

    const result = await pool.query(
      `UPDATE public.light_status
       SET status = $1
       WHERE id = 1
       RETURNING status`,
      [status]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Light status row not found"
      });
    }

    res.json({
      success: true,
      status: result.rows[0].status
    });
  } catch (error) {
    console.error("POST light error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update light status"
    });
  }
});

// Start backend from Electron
async function startServer() {
  if (server) return server;

  // Verify PostgreSQL before opening the app
  await pool.query("SELECT 1");

  server = await new Promise((resolve, reject) => {
    const newServer = app.listen(PORT, "127.0.0.1");

    newServer.once("listening", () => {
      console.log(`Backend running at http://127.0.0.1:${PORT}`);
      resolve(newServer);
    });

    newServer.once("error", reject);
  });

  return server;
}

// Stop backend and close database pool
async function stopServer() {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    server = null;
  }

  await pool.end();
}

// Also allow running backend directly for testing
if (require.main === module) {
  require("dotenv").config();

  startServer().catch(async (error) => {
    console.error("Backend startup failed:", error.message);
    await stopServer().catch(() => {});
    process.exit(1);
  });
}

module.exports = { startServer, stopServer };
require("dotenv").config();
