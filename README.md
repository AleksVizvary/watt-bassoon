# Watt Bassoon

A web app for finding a cleaner time to charge an electric vehicle using the UK Carbon Intensity API.

[Live demo](https://watt-bassoon.onrender.com/)

![Watt Bassoon in dark mode](docs/presentation-dark-mode.png)

![Watt Bassoon in light mode](docs/presentation-light-mode.png)

## Features

- Energy mix for today, tomorrow and the day after, with the cleanest day highlighted.
- Search for the cleanest charging window lasting 1–6 hours within the next 48 hours.
- Charger availability and selection of consecutive half-hour slots.
- Create, view and cancel reservations without an account.
- Extras: a responsive layout and a theme based on the system's light or dark mode.

## Technologies

- React and TypeScript
- Node.js
- PostgreSQL
- Vite
- Vitest and React Testing Library

## Requirements

- Node.js 26 and npm
- A PostgreSQL database with SSL support
- Internet connection to fetch energy data

## Run locally

Install dependencies:

```bash
npm ci
npm --prefix backend ci
npm --prefix frontend ci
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
npm --prefix frontend run check
npm --prefix backend run check
```

Frontend:

```bash
npm --prefix frontend test
```

Backend:

```bash
npm --prefix backend test
node --env-file=backend/.env --test backend/tests/database.test.ts
```

One backend test uses the real API, so it requires an internet connection and can fail if the API is unavailable.

The frontend tests cover charger selection, the calendar, the charging planner, the user identifier, and viewing and cancelling reservations. The backend tests cover the cleanest window and reservation requests. These are the priority because errors in the calculation or reservation rules could recommend the wrong period or accept an invalid booking. The database test requires a configured database.

Error messages and application behavior are described in [error scenarios](docs/error-scenarios.md).

## Deployment

The frontend and backend are hosted on Render, with PostgreSQL hosted on Neon. Deploy both services from `main`.

| Setting | Backend (Web Service) | Frontend (Static Site) |
| --- | --- | --- |
| Root Directory | `backend` | `frontend` |
| Build Command | `npm ci` | `npm ci && npm run build` |
| Start Command | `npm start` | — |
| Publish Directory | — | `dist` |

Set `NODE_VERSION=26` for both services. For the backend, set `TZ=Europe/London`, the database variables listed in `backend/.env.example`, and `FRONTEND_URL` to the frontend origin, including `https://` and without a trailing slash. Let Render provide `PORT` automatically.

For the frontend, set `VITE_API_URL` to the deployed backend URL before building. Keep database credentials in the backend environment only.

The same code runs locally with the `.env` files described above. The backend defaults to port `3000` and allows the frontend origin `http://localhost:5173`.

## Design decisions

The frontend and backend are independent npm packages, each with its own `package.json`, lockfile and dependencies, so each application can be installed and deployed independently. Install each package separately. The root package contains Prettier and commands that start or build the frontend.

The cleanest-window algorithm compares consecutive half-hour intervals in the next 48 hours and selects the window with the highest average share of clean energy. It skips incomplete, non-consecutive and past intervals.

Clean energy includes biomass, nuclear, hydro, wind and solar generation.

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

GET and DELETE /api/my-reservations use the X-Owner-Token header to identify the owner. The identifier is stored in the browser's localStorage. Clearing browser data removes access to that owner's reservations from the browser.

Energy data comes from the [Carbon Intensity API](https://carbonintensity.org.uk/).
