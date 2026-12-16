import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Search, SlidersHorizontal, X, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'
import { searchJobs, getSavedJobs, saveJob, deleteSavedJob } from '../lib/api'
import type { Job } from '../types'
import JobList from '../components/JobList'

const SOURCES = ['workday', 'greenhouse', 'lever', 'ashby', 'workable', 'recruitee', 'personio', 'rippling', 'hiretik']
const SOURCE_LABELS: Record<string, string> = {
  workday: 'Workday', greenhouse: 'Greenhouse', lever: 'Lever', ashby: 'Ashby',
  workable: 'Workable', recruitee: 'Recruitee', personio: 'Personio', rippling: 'Rippling', hiretik: 'HireTik',
}

export default function Discover() {
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [source, setSource] = useState('all')
  const [jobs, setJobs] = useState<Job[]>([])
  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set())
  const [savedIds, setSavedIds] = useState<Map<string, number>>(new Map())
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')
  const [offset, setOffset] = useState(0)
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const limit = 20

  const selectedSources = useMemo(() => source === 'all' ? SOURCES : [source], [source])

  useEffect(() => {
    getSavedJobs().then(items => {
      const keys = new Set<string>()
      const ids = new Map<string, number>()
      items.forEach(job => {
        const key = `${job.source}:${job.source_job_id || job.url}`
        keys.add(key); ids.set(key, job.id)
      })
      setSavedKeys(keys); setSavedIds(ids)
    }).catch(() => { /* Saved jobs will load when the saved page is opened. */ })
  }, [])

  async function runSearch(nextOffset = 0) {
    if (query.trim().length < 2) {
      setError('Enter at least two characters to search.')
      return
    }
    setLoading(true); setError(''); setOffset(nextOffset); setSearched(true)
    try {
      const result = await searchJobs({
        query: query.trim(),
        locations: location.trim() ? [location.trim()] : [],
        sources: selectedSources,
        limit,
        offset: nextOffset,
      })
      setJobs(result.items || [])
      setTotal(result.total ?? result.items?.length ?? 0)
      setHasMore(result.has_more ?? ((result.items?.length || 0) === limit))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.')
      setJobs([])
    } finally {
      setLoading(false)
    }
  }

  async function handleSave(job: Job) {
    const result = await saveJob(job)
    const key = `${job.source}:${job.source_job_id || job.url}`
    setSavedKeys(previous => new Set(previous).add(key))
    if (result.item && 'id' in result.item && typeof result.item.id === 'number') {
      setSavedIds(previous => new Map(previous).set(key, result.item.id as number))
    }
  }

  async function handleRemove(job: Job) {
    const key = `${job.source}:${job.source_job_id || job.url}`
    const id = savedIds.get(key)
    if (!id) return
    await deleteSavedJob(id)
    setSavedKeys(previous => { const next = new Set(previous); next.delete(key); return next })
    setSavedIds(previous => { const next = new Map(previous); next.delete(key); return next })
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div><div className="eyebrow">YOUR OPPORTUNITY DESK</div><h1>Find your next move.</h1><p>Search across the job boards you care about. Keep the good ones close.</p></div>
        <div className="heading-aside"><span className="live-dot" /> Nine sources connected</div>
      </div>

      <section className="search-panel">
        <div className="search-panel-heading"><div><span className="section-kicker">JOB DISCOVERY</span><h2>What are you looking for?</h2></div><div className="search-illustration"><Search size={23} /></div></div>
        <form className="search-form" onSubmit={event => { event.preventDefault(); runSearch(0) }}>
          <label className="field keyword-field"><span>KEYWORDS</span><div className="input-wrap"><Search size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="e.g. Backend Engineer, Technical Writer" /></div></label>
          <label className="field"><span>LOCATION</span><div className="input-wrap"><input value={location} onChange={event => setLocation(event.target.value)} placeholder="City, country or remote" /></div></label>
          <label className="field"><span>SOURCE</span><div className="input-wrap select-wrap"><SlidersHorizontal size={15}/><select value={source} onChange={event => setSource(event.target.value)}><option value="all">All sources</option>{SOURCES.map(item => <option key={item} value={item}>{SOURCE_LABELS[item]}</option>)}</select></div></label>
          <button className="primary-button search-button" type="submit" disabled={loading}>{loading ? 'Searching…' : 'Search roles'} <ArrowRight size={16}/></button>
        </form>
        <div className="search-footnote"><Sparkles size={13}/> Manual searches are temporary. Save a role to keep it in your workspace.</div>
      </section>

      <section className="results-section">
        <div className="results-heading"><div><span className="section-kicker">MATCHING OPPORTUNITIES</span><h2>{searched ? 'Search results' : 'Ready when you are'}</h2></div>{searched && <span className="result-count">{total.toLocaleString()} {total === 1 ? 'role' : 'roles'}</span>}</div>
        {error && <div className="error-banner"><span>{error}</span><button onClick={() => setError('')}><X size={15}/></button></div>}
        {loading ? <div className="loading-state"><div className="loader"/><strong>Looking across job boards</strong><span>This can take a little while while sources respond.</span></div> :
          !searched ? <div className="welcome-state"><div className="welcome-mark"><Search size={22}/></div><div><strong>A better way to keep your search moving.</strong><p>Start with a role, a skill or a company. We'll check the selected public job sources.</p></div></div> :
          <JobList jobs={jobs} savedKeys={savedKeys} onSave={handleSave} onRemove={handleRemove} />}
        {searched && !loading && jobs.length > 0 && <div className="pagination"><span>Showing {offset + 1}–{offset + jobs.length} of {total || 'many'}</span><div><button className="page-button" disabled={offset === 0} onClick={() => runSearch(Math.max(0, offset - limit))}><ChevronLeft size={16}/> Previous</button><button className="page-button" disabled={!hasMore} onClick={() => runSearch(offset + limit)}>Next <ChevronRight size={16}/></button></div></div>}
      </section>
    </div>
  )
}
