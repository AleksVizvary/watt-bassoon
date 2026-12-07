# Watt Bassoon

A web app for finding a cleaner time to charge an electric vehicle using the UK Carbon Intensity API.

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

The frontend tests cover charger selection, the calendar, the charging planner, and the user identifier. The backend tests cover the cleanest window and reservation requests. These checks cover selecting a valid time and handling unavailable slots. The database test requires a configured database.

## Design decisions

The frontend and backend are separate applications in one repository.

The cleanest-window algorithm compares consecutive half-hour intervals and selects the window with the highest average share of clean energy. It skips incomplete, non-consecutive and past intervals.

The database uses a PostgreSQL exclusion constraint to prevent overlapping reservations for the same charger, including when multiple requests are handled at the same time. Users can create, view, and cancel their reservations.

The backend uses the `Europe/London` time zone to calculate the requested date range.

## API

The backend provides:

```text
GET /api/chargers
GET /api/reservations?chargerId=1
POST /api/reservations
GET /api/cleanest-window?hours=3
```

The `hours` parameter must be a whole number from 1 to 6.

GET /api/reservations returns occupied intervals for the selected charger. POST /api/reservations creates a reservation using chargerId, ownerToken, start and end; dates include a time zone, for example UTC.

Energy data comes from the [Carbon Intensity API](https://carbonintensity.org.uk/).