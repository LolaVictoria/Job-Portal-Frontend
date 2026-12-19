import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ExternalLink, MapPin, BriefcaseBusiness, CalendarDays, AlertTriangle, FileText } from 'lucide-react'
import { getSavedJob } from '../lib/api'
import type { Job } from '../types'

function DetailSection({ title, value }: { title: string; value?: string }) {
  if (!value?.trim()) return null
  return <section className="snapshot-section"><h3>{title}</h3><p>{value}</p></section>
}

export default function SavedJobDetail() {
  const { id } = useParams()
  const [job, setJob] = useState<(Job & { id: number }) | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      if (!id || !/^\d+$/.test(id)) { setError('Invalid saved job.'); setLoading(false); return }
      setLoading(true); setError('')
      try {
        const result = await getSavedJob(Number(id))
        if (active) setJob(result)
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Could not load this saved job.')
      } finally { if (active) setLoading(false) }
    }
    void load()
    return () => { active = false }
  }, [id])

  if (loading) return <div className="loading-state detail-loading"><div className="loader"/><strong>Loading saved job snapshot</strong></div>
  if (error || !job) return <div className="page-stack"><Link className="back-link" to="/saved"><ArrowLeft size={15}/> Back to saved jobs</Link><div className="error-banner">{error || 'Saved job not found.'}</div></div>

  const applicationUrl = job.application_url || job.original_url || job.url
  const missing = Array.isArray(job.missing_fields) ? job.missing_fields : []
  const savedDate = job.saved_at ? new Date(job.saved_at).toLocaleString() : ''

  return (
    <div className="page-stack snapshot-page">
      <Link className="back-link" to="/saved"><ArrowLeft size={15}/> Back to saved jobs</Link>
      <header className="snapshot-header">
        <div className="company-monogram large">{job.company.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()}</div>
        <div className="snapshot-title-wrap">
          <div className="eyebrow">SAVED JOB SNAPSHOT</div>
          <h1>{job.title}</h1>
          <p>{job.company}</p>
          <div className="job-meta snapshot-meta">
            {job.location && <span><MapPin size={14}/>{job.location}</span>}
            {job.employment_type && <span><BriefcaseBusiness size={14}/>{job.employment_type}</span>}
            {savedDate && <span><CalendarDays size={14}/>Saved {savedDate}</span>}
          </div>
        </div>
        {applicationUrl && <a className="primary-button apply-button" href={applicationUrl} target="_blank" rel="noreferrer">Open original posting <ExternalLink size={15}/></a>}
      </header>
      {job.snapshot_complete === false && <div className="snapshot-warning"><AlertTriangle size={17}/><div><strong>This snapshot is incomplete.</strong><p>{missing.length ? `Missing details: ${missing.join(', ')}.` : 'Some job details were not available when this job was saved.'} The information below is what was captured at the time of saving.</p></div></div>}
      <div className="snapshot-layout">
        <main className="snapshot-content">
          <DetailSection title="Full job description" value={job.description}/>
          <DetailSection title="Responsibilities" value={job.responsibilities}/>
          <DetailSection title="Qualifications" value={job.qualifications}/>
          <DetailSection title="Skills, tools and technologies" value={job.skills}/>
          <DetailSection title="Experience requirements" value={job.experience_requirements}/>
          <DetailSection title="Education requirements" value={job.education_requirements}/>
          {!job.description && <div className="empty-state snapshot-empty"><FileText size={24}/><h3>No description was captured</h3><p>The original posting may no longer be available, or the source did not expose its description.</p></div>}
        </main>
        <aside className="snapshot-aside">
          <div className="snapshot-facts"><h3>Job details</h3>
            <div><span>Work arrangement</span><strong>{job.work_arrangement || 'Not specified'}</strong></div>
            <div><span>Employment type</span><strong>{job.employment_type || 'Not specified'}</strong></div>
            <div><span>Salary</span><strong>{job.salary || 'Not listed'}</strong></div>
            <div><span>Source</span><strong>{job.source || 'Manual'}</strong></div>
          </div>
          {job.original_url && <a className="source-link" href={job.original_url} target="_blank" rel="noreferrer">Original job URL <ExternalLink size={13}/></a>}
        </aside>
      </div>
    </div>
  )
}
