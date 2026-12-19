import type { ExtractionPreview, Job, SavedJobFields, SearchResponse } from '../types'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

export function getApiBase() {
  return API_BASE
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_BASE) {
    throw new Error('API URL is missing. Add VITE_API_BASE_URL to your .env file and restart Vite.')
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    })
  } catch {
    throw new Error('Could not reach the API. It may be waking up from sleep. Wait a moment and try again.')
  }

  if (!response.ok) {
    let detail = `Request failed (${response.status})`
    try {
      const payload = await response.json()
      if (typeof payload.detail === 'string') detail = payload.detail
    } catch { /* response had no JSON body */ }
    throw new Error(detail)
  }

  if (response.status === 204) return undefined as T
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) return undefined as T
  return response.json() as Promise<T>
}

function normalizeSavedJob<T extends Partial<Job> & { original_url?: string; application_url?: string }>(job: T): T & Job {
  return {
    ...job,
    url: job.original_url || job.url || job.application_url || '',
    original_url: job.original_url || job.url || '',
    application_url: job.application_url || job.original_url || job.url || '',
    saved_snapshot: true,
  } as T & Job
}

export async function searchJobs(input: {
  query: string
  locations: string[]
  sources: string[]
  limit: number
  offset: number
}) {
  const result = await request<SearchResponse>('/api/search', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return {
    ...result,
    items: result.items ?? result.jobs ?? [],
  }
}

export async function getScheduledJobs(params: {
  q?: string
  location?: string
  source?: string
  limit?: number
  offset?: number
}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query.set(key, String(value))
  })
  return request<{ items: Job[]; total: number; limit: number; offset: number }>(
    `/api/jobs?${query.toString()}`,
  )
}

export async function getSavedJobs(): Promise<(Job & { id: number })[]> {
  const result = await request<{ items: (Job & { id: number })[] }>('/api/saved-jobs')
  return (result.items ?? []).map(item => normalizeSavedJob(item))
}

export async function getSavedJob(id: number): Promise<Job & { id: number }> {
  const result = await request<Job & { id: number; original_url?: string; application_url?: string }>(`/api/saved-jobs/${id}`)
  return normalizeSavedJob(result)
}

export async function extractJobFromUrl(url: string): Promise<ExtractionPreview> {
  return request<ExtractionPreview>('/api/saved-jobs/extract', {
    method: 'POST',
    body: JSON.stringify({ url }),
  })
}

export async function saveJob(job: Job | SavedJobFields): Promise<Job & { id: number }> {
  const sourceJobId = 'id' in job && typeof job.id === 'number' ? job.id : undefined
  const originalUrl = job.original_url || job.url || ''
  const payload = {
    title: job.title,
    company: job.company,
    location: job.location || '',
    description: job.description || '',
    responsibilities: job.responsibilities || '',
    qualifications: job.qualifications || '',
    skills: job.skills || '',
    experience_requirements: job.experience_requirements || '',
    education_requirements: job.education_requirements || '',
    employment_type: job.employment_type || '',
    work_arrangement: job.work_arrangement || '',
    salary: job.salary || '',
    original_url: originalUrl,
    application_url: job.application_url || job.latest_url || job.url || originalUrl,
    source: job.source || 'manual',
    missing_fields: (job as SavedJobFields).missing_fields || [],
    ...(sourceJobId !== undefined ? { source_job_id: sourceJobId } : {}),
  }
  const result = await request<Job & { id: number }>('/api/saved-jobs', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return normalizeSavedJob(result)
}

export async function deleteSavedJob(id: number): Promise<void> {
  await request<void>(`/api/saved-jobs/${id}`, { method: 'DELETE' })
}
