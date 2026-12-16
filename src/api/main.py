"""API for the personal job-search dashboard."""

from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field
from psycopg import Error as PsycopgError

from src.search.manual_search import search_jobs
from src.storage.database import get_connection

app = FastAPI(
    title="Personal Job Alerts API",
    version="0.2.0",
    description="Backend API for the personal job-search dashboard.",
)


class ManualSearchRequest(BaseModel):
    query: str = Field(min_length=2, max_length=100)
    locations: list[str] = Field(default_factory=list, max_length=10)
    sources: list[str] = Field(
        default_factory=lambda: [
            "workday", "greenhouse", "lever", "ashby", "workable",
            "recruitee", "personio", "rippling", "hiretik",
        ],
        min_length=1,
        max_length=9,
    )
    limit: int = Field(default=100, ge=1, le=200)
    offset: int = Field(default=0, ge=0)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/jobs")
def list_jobs(
    q: str | None = Query(default=None, min_length=1, max_length=120),
    location: str | None = Query(default=None, min_length=1, max_length=120),
    source: str | None = Query(default=None, min_length=1, max_length=60),
    limit: int = Query(default=25, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
):
    """List jobs already collected by the existing six-hour scheduler."""
    conditions = []
    params = []
    if q:
        conditions.append("(title ILIKE %s OR company ILIKE %s)")
        pattern = f"%{q}%"
        params.extend([pattern, pattern])
    if location:
        conditions.append("location ILIKE %s")
        params.append(f"%{location}%")
    if source:
        conditions.append("source = %s")
        params.append(source.strip().lower())

    where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""
    try:
        with get_connection() as connection:
            total = connection.execute(
                f"SELECT COUNT(*) AS total FROM jobs {where_clause}", params
            ).fetchone()["total"]
            rows = connection.execute(
                f"""
                SELECT id, source, source_job_id, company, title, location,
                       url, latest_url, created_at, notification_status
                FROM jobs {where_clause}
                ORDER BY created_at DESC
                LIMIT %s OFFSET %s
                """,
                [*params, limit, offset],
            ).fetchall()
        return {"items": [dict(row) for row in rows], "total": total,
                "limit": limit, "offset": offset}
    except PsycopgError as exc:
        raise HTTPException(
            status_code=503,
            detail="The job database is currently unavailable.",
        ) from exc


@app.post("/api/search")
def manual_job_search(request: ManualSearchRequest):
    """Search enabled public job boards and HireTik's public feed.

    Manual search results are not written to Neon and this endpoint does not
    call recruiter/contact enrichment providers.
    """
    try:
        return search_jobs(
            request.query,
            locations=request.locations,
            sources=request.sources,
            limit=request.limit,
            offset=request.offset,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
