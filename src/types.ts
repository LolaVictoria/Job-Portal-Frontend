export type Job = {
  id?: number
  source: string
  source_job_id?: string
  company: string
  title: string
  location?: string
  url: string
  latest_url?: string
  description?: string
  created_at?: string
  posted_at?: string
  employment_type?: string
  remote?: boolean
}

export type SearchResponse = {
  items?: Job[]
  jobs?: Job[]
  total?: number
  limit?: number
  offset?: number
  has_more?: boolean
  next_offset?: number | null
  truncated?: boolean
  errors?: unknown[]
  stored?: boolean
  note?: string
}
