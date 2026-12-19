export type Job = {
  id?: number
  source: string
  source_job_id?: string | number | null
  company: string
  title: string
  location?: string
  url: string
  original_url?: string
  application_url?: string
  latest_url?: string
  description?: string
  responsibilities?: string
  qualifications?: string
  skills?: string
  experience_requirements?: string
  education_requirements?: string
  employment_type?: string
  work_arrangement?: string
  salary?: string
  created_at?: string
  posted_at?: string
  saved_at?: string
  snapshot_complete?: boolean
  missing_fields?: string[]
  saved_snapshot?: boolean
  remote?: boolean
}

export type SavedJobFields = Omit<Job, 'id' | 'saved_snapshot'> & {
  title: string
  company: string
  location: string
  description: string
  responsibilities: string
  qualifications: string
  skills: string
  experience_requirements: string
  education_requirements: string
  employment_type: string
  work_arrangement: string
  salary: string
  original_url: string
  application_url: string
  source: string
  missing_fields: string[]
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

export type ExtractionPreview = {
  job: Partial<SavedJobFields> & Pick<SavedJobFields, 'title' | 'company'> & { final_url?: string }
  extraction_succeeded: boolean
  missing_fields: string[]
}

