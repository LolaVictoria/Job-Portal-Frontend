import { useEffect, useState } from 'react'
import { Bookmark, RefreshCw } from 'lucide-react'
import { deleteSavedJob, getSavedJobs } from '../lib/api'
import type { Job } from '../types'
import JobList from '../components/JobList'

type SavedJob = Job & { id: number }

export default function Saved() {
  const [jobs, setJobs] = useState<SavedJob[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setLoading(true); setError('')
    try { setJobs(await getSavedJobs()) }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not load saved jobs.') }
    finally { setLoading(false) }
  }

  async function remove(job: Job) {
    const saved = jobs.find(item => item.source === job.source && (item.source_job_id || item.url) === (job.source_job_id || job.url))
    if (!saved) return
    await deleteSavedJob(saved.id)
    setJobs(previous => previous.filter(item => item.id !== saved.id))
  }

  useEffect(() => { void load() }, [])

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><div className="eyebrow">YOUR SHORTLIST</div><h1>Saved for later.</h1><p>Keep promising roles together while you decide what deserves an application.</p></div>
        <button className="secondary-button" onClick={load} disabled={loading}><RefreshCw size={15}/> Refresh</button>
      </div>
      <section className="results-section">
        <div className="results-heading"><div><span className="section-kicker">BOOKMARKED ROLES</span><h2>Your shortlist</h2></div><span className="result-count">{jobs.length} saved</span></div>
        {error && <div className="error-banner">{error}</div>}
        {loading ? <div className="loading-state"><div className="loader"/><strong>Loading your shortlist</strong></div> :
          <JobList jobs={jobs} savedKeys={new Set(jobs.map(job => `${job.source}:${job.source_job_id || job.url}`))} onRemove={remove} emptyTitle="Nothing saved yet" emptyText="When a role catches your eye, bookmark it and it will appear here." />}
      </section>
      <div className="quiet-tip"><Bookmark size={15}/> Your saved list is stored in your Neon database, not in this browser.</div>
    </div>
  )
}
