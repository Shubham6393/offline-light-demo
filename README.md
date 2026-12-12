# Offline Smart Light Control

A Windows desktop application built using **Electron, Node.js, Express.js, and PostgreSQL**. It allows users to switch a virtual light ON or OFF and stores the current status in a PostgreSQL database.

The application remembers the last saved light status, even after it is closed and reopened.

## Features

- Windows desktop application using Electron.
- Light ON/OFF control.
- Visual ON and OFF indicators.
- Express.js backend API.
- PostgreSQL database integration.
- Saves the current status in a single database row.
- Loads the last saved status when the application starts.
- Windows EXE installer.
- No internet connection required during normal local use.

## Technology Stack

| Technology | Purpose |
|---|---|
| Electron | Desktop application |
| HTML, CSS, JavaScript | Frontend |
| Node.js | Backend runtime |
| Express.js | REST API |
| PostgreSQL | Database |
| pg | PostgreSQL connection |
| electron-builder | Windows installer |

## Project Structure

```text
offline-light-demo/
│
├── backend/
│   ├── server.js
│   └── .env.example
│
├── frontend/
│   ├── images/
│   │   ├── light-on.svg
│   │   └── light-off.svg
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── main.js
├── preload.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## Requirements

For development:

- Windows 10 or Windows 11
- Node.js and npm
- PostgreSQL
- Git (optional)

For the installed desktop application:

- Windows 10 or Windows 11
- PostgreSQL installed and running locally
- The application database and table created in PostgreSQL

**Note:** The EXE installer packages the desktop application and backend. It does not install PostgreSQL automatically.

## 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/offline-light-demo.git
```

Open the project folder:

```bash
cd offline-light-demo
```

## 2. Install Dependencies

```bash
npm install
```

## 3. Set Up PostgreSQL

Open pgAdmin and create a database named:

```text
smart_light_db
```

Open the Query Tool for this database and execute:

```sql
CREATE TABLE public.light_status (
    id INTEGER PRIMARY KEY,
    status VARCHAR(3) NOT NULL
        CHECK (status IN ('ON', 'OFF'))
);

INSERT INTO public.light_status (id, status)
VALUES (1, 'OFF');
```

This application uses one row (`id = 1`) to store the current light status. It does not maintain status history.

## 4. Configure Database Connection for Development

Create a `.env` file inside the `backend` folder.

```env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=smart_light_db
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD
```

Replace `YOUR_POSTGRES_PASSWORD` with your PostgreSQL user's actual password.

**Security:** Do not upload your actual `.env` file or database password to GitHub.

## 5. Run the Application in Development Mode

From the project root, run:

```bash
npm start
```

Electron launches the desktop application and starts the Express backend.

## 6. Build the Windows EXE Installer

Install the packaging dependency if it is not already installed:

```bash
npm install --save-dev electron-builder
```

Build the installer:

```bash
npm run dist
```

After a successful build, the output will be generated in:

```text
release/
```

The installer will have a name similar to:

```text
Smart Light Control Setup 1.0.0.exe
```

## 7. Install and Run the EXE

1. Run the generated Windows installer.
2. Complete the installation.
3. Launch Smart Light Control.
4. On the first launch, the application creates its database configuration file.
5. Open the configuration file shown in the application's error message if it requests a password.

The configuration file is normally located at:

```text
%APPDATA%\offline-light-demo\.env
```

Enter your PostgreSQL connection settings:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=smart_light_db
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD
```

Save the file and restart the application.

Make sure PostgreSQL is running and the `smart_light_db` database and `public.light_status` table already exist.

## How It Works

```text
User clicks ON/OFF
        |
        v
Electron Frontend
        |
        v
Express REST API
        |
        v
PostgreSQL Database
        |
        v
Updates light_status row (id = 1)
        |
        v
Frontend displays saved status
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Checks backend and database connection |
| GET | `/api/light` | Retrieves the current light status |
| POST | `/api/light` | Updates the current light status |

Example request:

```json
{
  "status": "ON"
}
```

Allowed status values are `ON` and `OFF`.

## Database Design

Table: `public.light_status`

| Column | Type | Description |
|---|---|---|
| id | INTEGER | Primary key |
| status | VARCHAR(3) | Current light status |

Only one row is used by the application.

## Troubleshooting

**Database connection failed**
- Check whether PostgreSQL is running.
- Verify the database name, username, port, and password.
- Confirm that the database and table exist.

**Light status is not updating**
- Check that the Express backend is running.
- Verify that the `light_status` table contains the row with `id = 1`.

**Application asks for database configuration**
- Open the `.env` file at the path shown in the error message.
- Enter your PostgreSQL password.
- Save and restart the application.

## Offline Support

The application communicates with a PostgreSQL server running locally on the same computer. Internet access is not required for normal application usage. Internet is needed only for initial dependency installation, downloading the installer, or accessing the GitHub repository.

## License

This project is licensed under the ISC License.