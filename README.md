# Job Space Portal — frontend

A React + Vite + TypeScript dashboard for the Personal Job Alerts API.

## Features

- Manual job discovery across nine configured sources.
- Keyword, location and source filters.
- Paginated search results.
- Scheduled job feed from the existing six-hour collector.
- Saved jobs backed by Neon PostgreSQL.
- Responsive layout, loading states and API error handling.

## Setup

```powershell
npm install
Copy-Item .env.example .env
```

Open `.env` and set the deployed Render API URL:

```env
VITE_API_BASE_URL=https://YOUR-RENDER-SERVICE.onrender.com
```

Then start the app:

```powershell
npm run dev
```

## Build

```powershell
npm run build
```

## API

The frontend expects these endpoints:

- `GET /api/health`
- `GET /api/jobs`
- `POST /api/search`
- `POST /api/saved-jobs`
- `GET /api/saved-jobs`
- `DELETE /api/saved-jobs/{job_id}`

The backend must allow browser requests from the frontend's development and production origins through CORS.
