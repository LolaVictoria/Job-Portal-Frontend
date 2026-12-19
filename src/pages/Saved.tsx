import { useEffect, useState } from 'react'
import { Bookmark, Plus, RefreshCw } from 'lucide-react'
import { deleteSavedJob, getSavedJobs } from '../lib/api'
import type { Job } from '../types'
import JobList from '../components/JobList'
import AddSavedJobModal from '../components/AddSavedJobModal'

type SavedJob = Job & { id: number }

function jobKey(job: Job) {
  return `${job.source}:${job.original_url || job.url}`
}

export default function Saved() {
  const [jobs, setJobs] = useState<SavedJob[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  async function load() {
    setLoading(true); setError('')
    try { setJobs(await getSavedJobs()) }
    catch (err) { setError(err instanceof Error ? err.message : 'Could not load saved jobs.') }
    finally { setLoading(false) }
  }

  async function remove(job: Job) {
    if (!job.id) return
    await deleteSavedJob(job.id)
    setJobs(previous => previous.filter(item => item.id !== job.id))
  }

  function handleSaved(job: SavedJob) {
    setJobs(previous => [job, ...previous.filter(item => item.id !== job.id && jobKey(item) !== jobKey(job))])
    setShowAdd(false)
  }

  useEffect(() => { void load() }, [])

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><div className="eyebrow">YOUR SHORTLIST</div><h1>Saved for later.</h1><p>Keep promising roles together, with a copy of each job description.</p></div>
        <div className="saved-heading-actions"><button className="secondary-button" onClick={() => void load()} disabled={loading}><RefreshCw size={15}/> Refresh</button><button className="primary-button" onClick={() => setShowAdd(true)}><Plus size={16}/> Add a job</button></div>
      </div>
      <section className="results-section">
        <div className="results-heading"><div><span className="section-kicker">BOOKMARKED ROLES</span><h2>Your shortlist</h2></div><span className="result-count">{jobs.length} saved</span></div>
        {error && <div className="error-banner">{error}</div>}
        {loading ? <div className="loading-state"><div className="loader"/><strong>Loading your shortlist</strong></div> :
          <JobList jobs={jobs.map(job => ({ ...job, saved_snapshot: true }))} savedKeys={new Set(jobs.map(jobKey))} onRemove={remove} emptyTitle="Nothing saved yet" emptyText="Save a role from Discover, paste a job URL, or add its details manually." />}
      </section>
      <div className="quiet-tip"><Bookmark size={15}/> Your saved job snapshots are stored in your database, not just in this browser.</div>
      {showAdd && <AddSavedJobModal onClose={() => setShowAdd(false)} onSaved={handleSaved}/>}
    </div>
  )
}
