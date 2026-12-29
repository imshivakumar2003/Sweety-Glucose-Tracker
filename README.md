# Sweety — Blood Glucose Tracker | AI-assisted reference

**Important:** This reference implementation was generated with AI assistance for learning and review. It is not an independently completed candidate assessment. Review every file, run the project yourself, understand and make your own changes, and disclose AI assistance if using the material in a hiring submission. Check whether the hiring team permits AI-assisted work before submitting. Do not claim that the AI-generated code or tests are entirely your own. Publication of this learning reference does not constitute a submission to any hiring team.

A small personal glucose journal with React, Node.js, Express and PostgreSQL (PERN). It supports account registration, login, private reading CRUD, validated glucose values, and date-based reports. Uses fictional/demo readings only. This is not a medical diagnosis or treatment tool.

## 1. Install on Windows

Prerequisites: Node.js 20+ (a supported LTS version recommended), npm, PostgreSQL and Git. A local PostgreSQL installation or Docker Desktop can supply the database.

Open the extracted folder in VS Code. In its PowerShell terminal:

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Edit server/.env. Set DATABASE_URL to your actual local database and replace JWT_SECRET with a private random value (at least 24 characters). Generate one with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Do not commit .env. The sample Docker credentials are intentionally local-only demo values.

### PostgreSQL setup — choose one

**Docker (optional):** from project root, run `docker compose up -d db`. The example database URL matches this local Docker database.

**Local PostgreSQL:** open pgAdmin or psql after installing PostgreSQL, create a database named sweety, and edit DATABASE_URL with the correct username and password. The example URL is `postgresql://sweety:sweety_local_demo@localhost:5432/sweety`; if your user or password differs, adjust it. URL-encode password special characters. Do not share your database password.

From server:

```powershell
npm run db:init
npm run db:seed
npm run dev
```

API: http://localhost:5000/api/health

Open a second terminal:

```powershell
cd client
npm install
Copy-Item .env.example .env
npm run dev
```

Open http://localhost:5173. Login with the local fictional demo account `demo@example.com` / `DemoPass123!` or register a new test account. These demo credentials are not real account credentials.

## 2. How it works

- Users register with name/email/password. bcrypt hashes passwords. Login returns an expiring signed JWT.
- Protected routes derive the owner ID from the verified token, never from arbitrary client input.
- PostgreSQL stores dates as DATE and glucose as INTEGER. The unique constraint (user_id, reading_date, slot) and allowed slot constraint enforce one reading per slot and at most four per day, including concurrent inserts.
- API validation rejects missing, decimal and outside-40–600 values, invalid dates/slots and future dates. The client shows error messages.
- Daily report covers only the selected date; MTD begins on the first of that month; monthly covers the entire previous month relative to the selected date. Each report has count, minimum, maximum and mean rounded to one decimal. Daily also shows slots; empty reports show a friendly message.

### Endpoints

| Method | Path | Description |
| --- | --- | --- |
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Log in |
| GET | /api/readings | List signed-in user's readings |
| POST | /api/readings | Add a reading |
| PUT | /api/readings/:id | Update an owned reading |
| DELETE | /api/readings/:id | Delete an owned reading |
| GET | /api/reports/daily?date=YYYY-MM-DD | Daily |
| GET | /api/reports/mtd?date=YYYY-MM-DD | Month-to-date |
| GET | /api/reports/monthly?date=YYYY-MM-DD | Previous month |

## 3. Testing

From server run `npm test`. Unit tests check boundary values, dates, invalid slots and report range/summary. API integration test is skipped unless you set TEST_DATABASE_URL to a dedicated test database. It creates temporary fictional users and removes them after execution. Create an empty sweety_test database and set the environment variable before running (never use production data).

```powershell
$env:TEST_DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/sweety_test"
npm test
```

Manual checks:
1. Register a test account, log out, log back in.
2. Save 40 and 600 in different slots on one day. Try 39, 601, 100.5, blank value and a future date; each must be rejected.
3. Try duplicate slot and date; must be rejected. Save all four slots; no fifth distinct slot exists.
4. Edit value and slot, then delete. Verify report values recalculate.
5. Register another account; the existing readings cannot appear.
6. Select date 15 October 2026: monthly range must be September 1–30, not October. January selection must show December of the previous year.
7. Run the client build: `cd client; npm run build`.

## 4. Prepare your own submission

Use Git for genuine changes as you learn and edit. Create actual commits after meaningful implementation changes; do not backdate or fabricate the history. Verify the application yourself and capture screenshots of your actual running app (login, dashboard, CRUD, reports and validation). Add your own Notes section and explain the implementation, assumptions and what you improved. Review whether AI assistance is permitted before publishing and accurately disclose it.

The app uses a deliberately simple UI. Optional Docker PostgreSQL setup is supplied; other bonus features can be added after learning the required flows. No public repository or screenshots have been manufactured.

## 5. Notes and limitations

- PostgreSQL and SQL constraints are used rather than MongoDB as required.
- Server's date validation uses APP_TIMEZONE (default Asia/Kolkata); browser date input uses local device time. Align them for testing.
- JWT is held in React memory; refresh logs out. In a production system, consider carefully secured cookie sessions, rate limiting, account recovery, HTTPS, monitoring and audit controls. Do not deploy this demo as a real medical application.
- Reports currently aggregate the selected user's readings in the API. More efficient SQL aggregation and pagination could be added for large histories.
- No real health data, secrets or patient information belong in a public repository.

### Reference verification (AI workspace)
React production build succeeded. Seven pure unit tests passed. An API smoke check against a temporary PGlite PostgreSQL engine passed for registration, login, authentication, user isolation, duplicate handling, validation, reading creation, update, deletion and daily report. A separate native PostgreSQL integration test is included but was skipped because no native server was installed in the AI workspace. Run that test and the browser UI locally before relying on the app.

## Optional profile and trends (AI-assisted update)

This extension, its tests and these notes were also written with AI assistance. Use fictional data only. To upgrade an existing installation, stop the API, run `npm run db:init` in server with the intended DATABASE_URL, then restart the API and client. The schema adds nullable age, gender and city columns if missing. Existing accounts and readings are preserved. No reseed is needed.

Registration still works without profile information. Open My private profile to edit or clear fields. Age is a whole number from 1 to 120. Use a city or region only. GET and PUT /api/profile require a bearer token and operate on that account only. PUT replaces all optional fields. Details are stored in local PostgreSQL without application-level encryption. Anyone with database access or the shared demo login can access the corresponding data. No GPS or date of birth is collected.

Inclusive date and slot filters apply to history and both charts, independently of report dates. Charts average recorded readings in mg/dL, skip missing days and show sample counts. Show more reveals 12 additional rows. Filtering happens in memory after fetching all account readings. Run `node --test stats.test.js` in client for chart calculations. Server integration tests require a separate TEST_DATABASE_URL.

Care links and tips are general education from CDC and NIDDK. No profile or glucose values influence advice. This demo cannot diagnose, monitor emergencies or set treatment targets.
