# Watt Bassoon

A web app for finding a cleaner time to charge an electric vehicle using the UK Carbon Intensity API.

The project is a work in progress.

## Technologies

- React and TypeScript
- Node.js
- Vite
- Vitest and React Testing Library

## Requirements

- Node.js and npm
- Internet connection to fetch energy data

The project has been run locally with Node.js 26.

## Run locally

Install dependencies:

```bash
npm install
```

Start the backend:

```bash
TZ=Europe/London node backend/src/main.ts
```

In a second terminal, start the frontend:

```bash
npm run dev
```

Open the address shown in the terminal, usually `http://localhost:5173`.

## Run tests

Frontend:

```bash
npx vitest run frontend/tests/ChargingCalendar.test.tsx
```

Backend:

```bash
node --test backend/tests/findCleanestWindow.test.ts
```

One backend test uses the real API, so it requires an internet connection and can fail if the API is unavailable.

## API

The backend provides:

```text
GET /api/cleanest-window?hours=3
```

The `hours` parameter must be a whole number from 1 to 6.

Energy data comes from the [Carbon Intensity API](https://carbonintensity.org.uk/).