# Watt Bassoon

A web app for finding a cleaner time to charge an electric vehicle using the UK Carbon Intensity API.

![Watt Bassoon in dark mode](docs/presentation-dark-mode.png)

![Watt Bassoon in light mode](docs/presentation-light-mode.png)

The project is a work in progress.

## Technologies

- React and TypeScript
- Node.js
- PostgreSQL
- Vite
- Vitest and React Testing Library

## Requirements

- Node.js and npm
- A PostgreSQL database
- Internet connection to fetch energy data

The project has been run locally with Node.js 26.

## Run locally

Install dependencies:

```bash
npm install
```

Create `backend/.env` and `frontend/.env` using the respective `.env.example` files, then fill in the required values.

The frontend example connects to the local backend. The backend example contains a database host and user; set your database password in `backend/.env` and use your own database settings if needed. Do not commit `.env` files.

For a new database, run `backend/db/init.sql` to create the tables and add three example chargers.

Start the backend:

```bash
TZ=Europe/London node --env-file=backend/.env backend/src/server.ts
```

In a second terminal, start the frontend:

```bash
npm run dev
```

Open the address shown in the terminal, usually `http://localhost:5173`.

## Run tests

Check TypeScript in both applications:

```bash
npx tsc -p frontend/tsconfig.json
npx tsc -p backend/tsconfig.json
```

Frontend:

```bash
npx vitest run frontend/tests
```

Backend:

```bash
node --test backend/tests/findCleanestWindow.test.ts backend/tests/reservations.test.ts backend/tests/myReservations.test.ts
node --env-file=backend/.env --test backend/tests/database.test.ts
```

One backend test uses the real API, so it requires an internet connection and can fail if the API is unavailable.

The frontend tests cover charger selection, the calendar, the charging planner, the user identifier, and viewing and cancelling reservations. The backend tests cover the cleanest window and reservation requests. These checks cover selecting a valid time and handling unavailable slots. The database test requires a configured database.

## Design decisions

The frontend and backend are separate npm workspaces in one repository. Each has its own `package.json`; the root `package.json` contains shared tools and commands. Run `npm install` from the root to install both.

For deployment, the backend reads `PORT` (default: `3000`) and `FRONTEND_URL` (default: `http://localhost:5173`). Set `FRONTEND_URL` to the frontend origin, including `https://` and without a trailing slash. Set `VITE_API_URL` in the frontend build environment to the deployed backend URL.

On Render, leave Root Directory empty, use `npm ci` as the backend Build Command and `node backend/src/server.ts` as the Start Command. Set `NODE_VERSION=26`, `TZ=Europe/London`, `FRONTEND_URL` and the database variables from `backend/.env.example`. Render provides `PORT` automatically.

The cleanest-window algorithm compares consecutive half-hour intervals in the next 48 hours and selects the window with the highest average share of clean energy. It skips incomplete, non-consecutive and past intervals.

The daily energy mix is calculated from available half-hour intervals. Incomplete days are marked, and the cleanest day is chosen using the available data.

The frontend shows request errors to the user and logs their details in the browser console.

The database uses a PostgreSQL exclusion constraint to prevent overlapping reservations for the same charger, including when multiple requests are handled at the same time. Users can create, view, and cancel their reservations.

The backend uses the `Europe/London` time zone to calculate the requested date range.

## API

The backend provides:

```text
GET /api/chargers
GET /api/reservations?chargerId=1
POST /api/reservations
GET /api/my-reservations
DELETE /api/my-reservations?id=1
GET /api/cleanest-window?hours=3
GET /api/energy-mix
```

The `hours` parameter must be a whole number from 1 to 6.

GET /api/reservations returns occupied intervals for the selected charger. POST /api/reservations creates a reservation using chargerId, ownerToken, start and end; dates include a time zone, for example UTC.

GET and DELETE /api/my-reservations use the X-Owner-Token header to identify the owner. The identifier is stored in the browser's localStorage.

Energy data comes from the [Carbon Intensity API](https://carbonintensity.org.uk/).
