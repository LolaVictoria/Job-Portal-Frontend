# Job Space Portal — frontend

React, Vite and TypeScript dashboard for the Job Space FastAPI backend.

## Current features

- Manual job discovery across nine supported sources.
- Keyword, location and source filters with pagination.
- Scheduled job feed from the existing collection workflow.
- Save jobs from Discover with the available job details.
- Add saved jobs by pasting a public job-posting URL and reviewing extracted details before saving.
- Manually add a job when URL extraction is unavailable or incomplete.
- Persist a job-description snapshot, including responsibilities, qualifications, skills, requirements, work arrangement and salary when available.
- View saved job snapshots independently of the original posting's availability.
- Clearly mark snapshots that were incomplete when saved.
- Remove saved jobs from the shortlist.

## Setup (Windows PowerShell)

```powershell
npm install
Copy-Item .env.example .env
```

Set `VITE_API_BASE_URL` in `.env` to the deployed FastAPI backend URL, without a trailing slash. Do not commit `.env`.

Start the development server:

```powershell
npm run dev
```

## Production build

```powershell
npm run build
```

## Backend endpoints used

- `POST /api/search`
- `GET /api/jobs`
- `POST /api/saved-jobs/extract` — URL extraction preview; does not save
- `POST /api/saved-jobs` — saves a complete or explicitly reviewed snapshot
- `GET /api/saved-jobs`
- `GET /api/saved-jobs/{saved_job_id}`
- `DELETE /api/saved-jobs/{saved_job_id}`

The backend must allow the frontend's development and production origins through CORS.
