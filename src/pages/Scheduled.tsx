import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { getScheduledJobs } from '../lib/api'
import type { Job } from '../types'
import JobList from '../components/JobList'

export default function Scheduled() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [offset, setOffset] = useState(0)
  const limit = 25

  async function load(nextOffset = 0) {
    setLoading(true); setError(''); setOffset(nextOffset)
    try {
      const result = await getScheduledJobs({ limit, offset: nextOffset })
      setJobs(result.items); setTotal(result.total)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load scheduled jobs.')
    } finally { setLoading(false) }
  }

  useEffect(() => { void load(0) }, [])

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><div className="eyebrow">AUTOMATED COLLECTION</div><h1>Job alerts.</h1><p>Roles collected by your six-hour scheduled workflow.</p></div>
        <button className="secondary-button" onClick={() => load(offset)} disabled={loading}><RefreshCw size={15}/> Refresh</button>
      </div>
      <section className="results-section">
        <div className="results-heading"><div><span className="section-kicker">COLLECTED ROLES</span><h2>Your alert feed</h2></div><span className="result-count">{total.toLocaleString()} roles</span></div>
        {error && <div className="error-banner">{error}</div>}
        {loading ? <div className="loading-state"><div className="loader"/><strong>Loading your alert feed</strong></div> : <JobList jobs={jobs} emptyTitle="No collected jobs yet" emptyText="Your scheduled workflow will add matching roles here." />}
        {!loading && jobs.length > 0 && <div className="pagination"><span>Showing {offset + 1}–{offset + jobs.length} of {total}</span><div><button className="page-button" disabled={offset === 0} onClick={() => load(Math.max(0, offset - limit))}>Previous</button><button className="page-button" disabled={offset + limit >= total} onClick={() => load(offset + limit)}>Next</button></div></div>}
      </section>
    </div>
  )
}
