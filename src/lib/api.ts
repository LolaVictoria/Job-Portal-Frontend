import type { Job, SearchResponse } from '../types'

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

  return response.json() as Promise<T>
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

export async function getSavedJobs() {
  const result = await request<{ items: (Job & { id: number })[] }>('/api/saved-jobs')
  return result.items ?? []
}

export async function saveJob(job: Job) {
  return request<{ saved: boolean; item: Job }>('/api/saved-jobs', {
    method: 'POST',
    body: JSON.stringify({
      source: job.source,
      source_job_id: job.source_job_id || job.url,
      company: job.company,
      title: job.title,
      location: job.location || '',
      url: job.url,
    }),
  })
}

export async function deleteSavedJob(id: number) {
  return request<{ deleted: boolean }>(`/api/saved-jobs/${id}`, { method: 'DELETE' })
}
