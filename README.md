# Sweety – Blood Glucose Tracker

Sweety is a personal glucose journal built with React, Node.js, Express and PostgreSQL. It allows a user to record up to four blood glucose readings per day, view reports and explore trends in a simple dashboard.

## Features

- Registration and login with bcrypt password hashing and JWT authentication.
- Private user profiles with optional age, gender and city.
- Add, view, edit and delete glucose readings.
- Four daily slots: Morning (fasting), After breakfast, After lunch and After dinner.
- Server-side validation and clear error messages.
- Daily, month-to-date and previous-month reports with highest, lowest, average and count.
- Daily glucose trend and time-slot average charts; date and slot filters.
- General glucose-management education links from CDC and NIDDK.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Authentication | bcrypt, JWT |
| Testing | Node.js test runner |
| Local database setup | PostgreSQL or Docker Compose |

## Getting Started

### Prerequisites

- Node.js 20 or newer (a supported LTS release is recommended)
- npm and Git
- PostgreSQL installed locally, or Docker Desktop

Clone the repository and open it in VS Code:

```powershell
git clone https://github.com/imshivakumar2003/Sweety-Glucose-Tracker.git
cd Sweety-Glucose-Tracker
```

### 1. Configure PostgreSQL

Choose one of the following options.

**Docker:** from the project root, run:

```powershell
docker compose up -d db
```

The example database URL matches the local Docker configuration. Its sample credentials are for development only.

**Local PostgreSQL:** create a database named `sweety` using pgAdmin or psql. Use your own local PostgreSQL username, password and port.

### 2. Start the API

In a VS Code terminal, from the project root:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Edit `server/.env` to set your database connection string and a unique private JWT signing secret. For example, generate a random secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

| Variable | Purpose |
| --- | --- |
| DATABASE_URL | PostgreSQL connection string |
| JWT_SECRET | Private JWT signing secret |
| PORT | API port (default 5000) |
| CLIENT_ORIGIN | Allowed frontend origin (default http://localhost:5173) |
| APP_TIMEZONE | Date validation time zone (default Asia/Kolkata) |

Never commit actual `.env` files or real credentials. URL-encode special characters in database passwords.

Initialize the schema, optionally seed fictional demo readings for a fresh database, and start the server:

```powershell
npm run db:init
npm run db:seed
npm run dev
```

API health check: http://localhost:5000/api/health

### 3. Start the React frontend

Open a second terminal from the project root:

```powershell
cd client
npm install
Copy-Item .env.example .env
npm run dev
```

The client environment variable `VITE_API_URL` points to the Express API (default `http://localhost:5000/api`).

Open http://localhost:5173. If you ran the demo seed script, log in using the fictional account:

- Email: `demo@example.com`
- Password: `DemoPass123!`

You can also create your own test account. Keep any real patient information out of demo data.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate |
| GET | /api/profile | View private profile |
| PUT | /api/profile | Update private profile |
| GET | /api/readings | List own readings |
| POST | /api/readings | Add a reading |
| PUT | /api/readings/:id | Update a reading |
| DELETE | /api/readings/:id | Delete a reading |
| GET | /api/reports/daily?date=YYYY-MM-DD | Daily report |
| GET | /api/reports/mtd?date=YYYY-MM-DD | Month-to-date report |
| GET | /api/reports/monthly?date=YYYY-MM-DD | Previous-month report |

## Validation and Data Model

PostgreSQL stores glucose readings in the `readings` table and account details in the `users` table. The reading owner is derived from the authenticated JWT; users cannot access one another's readings through the API.

- Glucose value is required and must be an integer from 40 to 600 mg/dL.
- A future reading date is rejected.
- A unique constraint on user, reading date and slot prevents duplicate readings, including concurrent inserts.
- The four allowed slots enforce the daily limit.
- Age, when provided, must be a whole number from 1 to 120.

Reports calculate highest, lowest, average (rounded to one decimal place) and count. For a selected date of 15 October 2026, the daily report covers 15 October, month-to-date covers 1–15 October, and monthly covers 1–30 September. Empty ranges display a friendly message.

## Tests

Run backend unit tests:

```powershell
cd server
npm test
```

The PostgreSQL integration test requires a separate test database. Create an empty `sweety_test` database and set its connection URL before running the tests:

```powershell
$env:TEST_DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/sweety_test"
npm test
```

Never point the integration tests at a database containing real user data.

From the `client` folder:

```powershell
node --test stats.test.js
npm run build
```

Tests cover validation boundaries, report ranges and calculations, account isolation and reading operations. Local verification included the API integration test, chart test, React build, database connection and login.

## Notes and Future Improvements

- The server uses Asia/Kolkata by default; the browser uses the device's local time.
- Optional profile fields are nullable and can be edited or cleared. No GPS or birth date is collected.
- JWTs are held in React memory; page refresh requires a new login.
- Filtering and reporting currently operate on the user's retrieved readings. SQL aggregation and pagination would help with larger histories.
- Additional production improvements could include HTTPS, rate limiting, secured session storage, account recovery, monitoring and audit controls.
- Profile data is not encrypted at the application level. Use fictional data only; this educational application is not a medical diagnosis, treatment or emergency-monitoring tool.

## Development Attribution

AI assistance generated the initial implementation, subsequent feature additions and test cases. The application was configured and reviewed on the local Windows environment, including PostgreSQL connectivity and login testing. This is an AI-assisted project, not an unaided assessment.

