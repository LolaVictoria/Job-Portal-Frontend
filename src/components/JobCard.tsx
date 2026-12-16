import { useState } from 'react'
import { Bookmark, BookmarkCheck, ExternalLink, MapPin, Clock3 } from 'lucide-react'
import type { Job } from '../types'

function sourceName(source: string) {
  const names: Record<string, string> = {
    workday: 'Workday', greenhouse: 'Greenhouse', lever: 'Lever', ashby: 'Ashby',
    workable: 'Workable', recruitee: 'Recruitee', personio: 'Personio',
    rippling: 'Rippling', hiretik: 'HireTik',
  }
  return names[source?.toLowerCase()] || source || 'Other'
}

function initials(company: string) {
  return company.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
}

type Props = {
  job: Job
  saved?: boolean
  onSave?: (job: Job) => Promise<void> | void
  onRemove?: () => Promise<void> | void
}

export default function JobCard({ job, saved = false, onSave, onRemove }: Props) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSave() {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      if (saved && onRemove) await onRemove()
      else if (onSave) await onSave(job)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="job-card">
      <div className="company-monogram">{initials(job.company || 'J')}</div>
      <div className="job-main">
        <div className="job-topline">
          <span className="source-label">{sourceName(job.source)}</span>
          {job.created_at && <span className="posted-label"><Clock3 size={12} /> Added {new Date(job.created_at).toLocaleDateString()}</span>}
        </div>
        <a className="job-title" href={job.url} target="_blank" rel="noreferrer">{job.title}</a>
        <div className="job-company">{job.company}</div>
        <div className="job-meta">
          {job.location && <span><MapPin size={13} />{job.location}</span>}
          {job.employment_type && <span>{job.employment_type}</span>}
        </div>
        {message && <div className="inline-error">{message}</div>}
      </div>
      <div className="job-actions">
        <button className={`icon-button ${saved ? 'is-saved' : ''}`} onClick={handleSave} disabled={busy} title={saved ? 'Remove saved job' : 'Save job'} aria-label={saved ? 'Remove saved job' : 'Save job'}>
          {saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
        </button>
        <a className="open-job" href={job.url} target="_blank" rel="noreferrer">View role <ExternalLink size={13} /></a>
      </div>
    </article>
  )
}
