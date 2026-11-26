const API_URL = "http://127.0.0.1:3001/api";

const lightImage = document.getElementById("lightImage");
const lightStatus = document.getElementById("lightStatus");
const toggleButton = document.getElementById("toggleButton");
const message = document.getElementById("message");

const backendStatus = document.getElementById("backendStatus");
const databaseStatus = document.getElementById("databaseStatus");

let currentStatus = "OFF";
let isUpdating = false;

// Update UI
function updateUI(status) {

    currentStatus = status;

    if (status === "ON") {

        lightImage.src = "images/light-on.svg";

        lightStatus.innerText = "LIGHT ON";

        message.innerText = "Light is currently switched ON";

        toggleButton.innerText = "TURN OFF";

        toggleButton.classList.add("off");

    } else {

        lightImage.src = "images/light-off.svg";

        lightStatus.innerText = "LIGHT OFF";

        message.innerText = "Light is currently switched OFF";

        toggleButton.innerText = "TURN ON";

        toggleButton.classList.remove("off");
    }
}

// Check backend and database
async function checkConnection() {

    try {

        const response = await fetch(`${API_URL}/health`);

        if (!response.ok) {
            throw new Error("Backend unavailable");
        }

        const data = await response.json();

        backendStatus.innerText = "Backend: Connected";
        backendStatus.style.color = "#4ade80";

        databaseStatus.innerText = "Database: Connected";
        databaseStatus.style.color = "#4ade80";

        return data.success;

    } catch (error) {

        backendStatus.innerText = "Backend: Disconnected";
        backendStatus.style.color = "#f87171";

        databaseStatus.innerText = "Database: Unavailable";
        databaseStatus.style.color = "#f87171";

        return false;
    }
}

// Get saved status from database
async function loadLightStatus() {

    try {

        const response = await fetch(`${API_URL}/light`);

        if (!response.ok) {
            throw new Error("Unable to fetch status");
        }

        const data = await response.json();

        updateUI(data.status);

        toggleButton.disabled = false;

    } catch (error) {

        message.innerText = "Unable to load light status";

        toggleButton.disabled = true;
    }
}

// Toggle light
async function toggleLight() {

    if (isUpdating) return;

    isUpdating = true;
    toggleButton.disabled = true;

    const newStatus = currentStatus === "ON" ? "OFF" : "ON";

    try {

        const response = await fetch(`${API_URL}/light`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                status: newStatus
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Update failed");
        }

        // Update UI only after successful database update
        updateUI(data.status);

        message.innerText = `Light successfully turned ${data.status}`;

    } catch (error) {

        message.innerText = "Error: " + error.message;

        await loadLightStatus();
        await checkConnection();

    } finally {

        isUpdating = false;
        toggleButton.disabled = false;
    }
}

// Button click
toggleButton.addEventListener("click", toggleLight);

// Application initialization
async function initializeApp() {

    document.getElementById("appVersion").innerText =
        `Version: ${window.appInfo.version}`;

    const connected = await checkConnection();

    if (connected) {
        await loadLightStatus();
    } else {
        message.innerText = "Please start the backend and check PostgreSQL.";
        toggleButton.disabled = true;
    }
}

initializeApp();