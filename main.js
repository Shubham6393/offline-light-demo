
const {
  app,
  BrowserWindow,
  dialog
} = require("electron");

const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");

// Load database configuration from an external location
const configPath = app.isPackaged
  ? path.join(app.getPath("userData"), ".env")
  : path.join(__dirname, "backend", ".env");

// Create a configuration template on the first packaged launch
if (app.isPackaged && !fs.existsSync(configPath)) {
  fs.mkdirSync(path.dirname(configPath), { recursive: true });

  fs.writeFileSync(
    configPath,
    [
      "PORT=3001",
      "DB_HOST=localhost",
      "DB_PORT=5432",
      "DB_NAME=smart_light_db",
      "DB_USER=postgres",
      "DB_PASSWORD=YOUR_POSTGRES_PASSWORD",
      ""
    ].join("\n"),
    "utf8"
  );
}

dotenv.config({ path: configPath });

const { startServer, stopServer } = require("./backend/server");

let mainWindow;
let quitting = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 650,
    height: 750,
    minWidth: 500,
    minHeight: 600,
    title: "Smart Light Control",

    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(
    path.join(__dirname, "frontend", "index.html")
  );
}

app.whenReady().then(async () => {
  try {
    if (
      app.isPackaged &&
      (!process.env.DB_PASSWORD ||
       process.env.DB_PASSWORD === "YOUR_POSTGRES_PASSWORD")
    ) {
      dialog.showErrorBox(
        "Database Configuration Required",
        `Please edit this configuration file and enter your PostgreSQL password:\n\n${configPath}\n\nThen restart the application.`
      );

      app.quit();
      return;
    }

    await startServer();
    createWindow();

  } catch (error) {
    console.error("Application startup error:", error);

    dialog.showErrorBox(
      "Application Startup Failed",
      `Unable to start the application.\n\nPlease check that PostgreSQL is running and your database settings are correct.\n\nError: ${error.message}`
    );

    app.quit();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// Close Express and PostgreSQL connections before quitting Electron
app.on("before-quit", (event) => {
  if (quitting) return;

  event.preventDefault();
  quitting = true;

  stopServer()
    .catch((error) => {
      console.error("Backend shutdown error:", error);
    })
    .finally(() => {
      app.quit();
    });
});
