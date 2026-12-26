
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react'

import {
  searchJobs,
  getSavedJobs,
  saveJob,
  deleteSavedJob,
} from '../lib/api'

import type { Job } from '../types'

import JobList from '../components/JobList'
import TagInput from '../components/ui/TagInput'

const SOURCES = [
  'workday',
  'greenhouse',
  'lever',
  'ashby',
  'workable',
  'recruitee',
  'personio',
  'rippling',
  'hiretik',
]

const SOURCE_LABELS: Record<string, string> = {
  workday: 'Workday',
  greenhouse: 'Greenhouse',
  lever: 'Lever',
  ashby: 'Ashby',
  workable: 'Workable',
  recruitee: 'Recruitee',
  personio: 'Personio',
  rippling: 'Rippling',
  hiretik: 'HireTik',
}

const fieldClassName =
  'h-[46px] w-full rounded-xl border border-[#e2e8e3] bg-white px-3.5 text-sm text-[#34443e] outline-none transition focus:border-[#8bbca8] focus:ring-[3px] focus:ring-[#edf6f0]'

const labelClassName =
  'grid min-w-0 gap-2 text-xs font-medium text-[#52635b]'

export default function Discover() {
  const [query, setQuery] = useState('')
  const [locations, setLocations] = useState<string[]>([])
  const [jobTitles, setJobTitles] = useState<string[]>([])
  const [seniority, setSeniority] = useState('all')
  const [includeKeywords, setIncludeKeywords] = useState<string[]>([])
  const [excludeKeywords, setExcludeKeywords] = useState<string[]>([])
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

  const selectedSources = useMemo(
    () => (source === 'all' ? SOURCES : [source]),
    [source],
  )

  useEffect(() => {
    getSavedJobs()
      .then(items => {
        const keys = new Set<string>()
        const ids = new Map<string, number>()

        items.forEach(job => {
          const key = `${job.source}:${job.original_url || job.url}`
          keys.add(key)
          ids.set(key, job.id)
        })

        setSavedKeys(keys)
        setSavedIds(ids)
      })
      .catch(() => {
        /* Saved jobs will load when the saved page is opened. */
      })
  }, [])

  async function runSearch(nextOffset = 0) {
    if (query.trim().length < 2) {
      setError('Enter at least two characters to search.')
      return
    }

    setLoading(true)
    setError('')
    setOffset(nextOffset)
    setSearched(true)

    try {
      const result = await searchJobs({
        query: query.trim(),
        locations,
        job_titles: jobTitles,
        seniority,
        include_keywords: includeKeywords,
        exclude_keywords: excludeKeywords,
        sources: selectedSources,
        limit,
        offset: nextOffset,
      })

      setJobs(result.items || [])
      setTotal(result.total ?? result.items?.length ?? 0)
      setHasMore(result.has_more ?? (result.items?.length || 0) === limit)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed.')
      setJobs([])
      setTotal(0)
      setHasMore(false)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave(job: Job) {
    const result = await saveJob(job)
    const key = `${job.source}:${job.original_url || job.url}`

    setSavedKeys(previous => new Set(previous).add(key))

    if (typeof result.id === 'number') {
      setSavedIds(previous => new Map(previous).set(key, result.id))
    }
  }

  async function handleRemove(job: Job) {
    const key = `${job.source}:${job.original_url || job.url}`
    const id = savedIds.get(key)

    if (!id) return

    await deleteSavedJob(id)

    setSavedKeys(previous => {
      const next = new Set(previous)
      next.delete(key)
      return next
    })

    setSavedIds(previous => {
      const next = new Map(previous)
      next.delete(key)
      return next
    })
  }

  return (
    <div className="grid gap-[30px]">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="mt-[10px] mb-[7px] font-[Manrope] text-[29px] font-bold leading-[1.16] tracking-[-1.7px] text-[#1c2c29] sm:text-[36px]">
            Find your next move.
          </h1>

          <p className="text-[13px] leading-relaxed text-[#7d8986]">
            Search across the job boards you care about. Keep the good ones
            close.
          </p>

          <div className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-[#84918a]">
            <Sparkles size={14} className="mt-0.5 shrink-0 text-[#377e68]" />
            <p>
              Start with a role, a skill or a company. We'll check the selected
              public job sources.
            </p>
          </div>
        </div>
      </div>

      <section className="rounded-[13px] border border-[#e7ece7] bg-white px-[17px] py-5 shadow-[0_4px_16px_rgba(31,57,48,0.025)] sm:px-[27px] sm:pt-[25px] sm:pb-[18px]">
        <div className="mb-[22px] flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-[11px] bg-[#edf5f0] text-[#377e68]">
            <Search size={21} />
          </div>

          <div>
            <span className="text-[9px] font-bold tracking-[1.45px] text-[#7c9189]">
              JOB DISCOVERY
            </span>

            <h2 className="mt-0.5 font-[Manrope] text-[17px] font-bold tracking-[-0.45px] text-[#253531]">
              What are you looking for?
            </h2>
          </div>
        </div>

        <form
          className="grid grid-cols-1 gap-4"
          onSubmit={event => {
            event.preventDefault()
            void runSearch(0)
          }}
        >
          <div className="grid grid-cols-1 gap-3 min-[761px]:grid-cols-[minmax(190px,1.5fr)_minmax(140px,0.85fr)]">
            <label className={labelClassName}>
              Keywords
              <div className="flex h-[46px] items-center gap-3 rounded-xl border border-[#e2e8e3] bg-white px-3.5 text-[#81918a] transition focus-within:border-[#8bbca8] focus-within:ring-[3px] focus-within:ring-[#edf6f0]">
                <Search size={17} className="shrink-0" />

                <input
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="e.g. Backend Engineer, Technical Writer"
                  className="w-full min-w-0 bg-transparent text-sm text-[#34443e] outline-none placeholder:text-[#aab4ae]"
                />
              </div>
            </label>

            <label className={labelClassName}>
              Source
              <div className="flex h-[46px] items-center gap-3 rounded-xl border border-[#e2e8e3] bg-white px-3.5 text-[#81918a] transition focus-within:border-[#8bbca8] focus-within:ring-[3px] focus-within:ring-[#edf6f0]">
                <SlidersHorizontal size={16} className="shrink-0" />

                <select
                  value={source}
                  onChange={event => setSource(event.target.value)}
                  className="w-full min-w-0 cursor-pointer appearance-none bg-transparent text-sm text-[#34443e] outline-none"
                >
                  <option value="all">All sources</option>
                  {SOURCES.map(item => (
                    <option key={item} value={item}>
                      {SOURCE_LABELS[item]}
                    </option>
                  ))}
                </select>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 min-[761px]:grid-cols-2">
            <TagInput
              label="Locations"
              value={locations}
              onChange={setLocations}
              maxItems={10}
              placeholder="Add a city, country or remote"
              hint="Add up to 10 locations. You can enter your own."
            />

            <TagInput
              label="Job titles"
              value={jobTitles}
              onChange={setJobTitles}
              maxItems={5}
              placeholder="Add a job title or role"
              hint="Add up to 5 job titles. You can enter your own."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 min-[761px]:grid-cols-2">
            <label className={labelClassName}>
              Seniority
              <select
                value={seniority}
                onChange={event => setSeniority(event.target.value)}
                className={fieldClassName}
              >
                <option value="all">All seniority levels</option>
                <option value="internship">Internship</option>
                <option value="entry">Entry-level</option>
                <option value="junior">Junior</option>
                <option value="mid">Mid-level</option>
                <option value="senior">Senior</option>
                <option value="lead">Lead</option>
                <option value="manager">Manager</option>
                <option value="director">Director</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 min-[761px]:grid-cols-2">
            <TagInput
              label="Keywords to include"
              value={includeKeywords}
              onChange={setIncludeKeywords}
              maxItems={20}
              placeholder="e.g. Python, Django, APIs"
              hint="Jobs must match at least one included keyword."
            />

            <TagInput
              label="Keywords to exclude"
              value={excludeKeywords}
              onChange={setExcludeKeywords}
              maxItems={20}
              placeholder="e.g. unpaid, internship"
              hint="Jobs matching any excluded keyword will be filtered out."
            />
          </div>

          {!searched && error && (
            <div
              role="alert"
              className="flex justify-between gap-3 rounded-lg border border-[#f1d5d0] bg-[#fff8f6] px-4 py-3 text-sm text-[#a34e42]"
            >
              <span>{error}</span>

              <button
                type="button"
                onClick={() => setError('')}
                className="shrink-0"
                aria-label="Dismiss error"
              >
                <X size={15} />
              </button>
            </div>
          )}

          <div className="flex flex-col gap-3 min-[761px]:flex-row min-[761px]:items-center min-[761px]:justify-between">
            <div className="flex items-center gap-[7px] text-[10px] text-[#87938d]">
              <Sparkles size={13} className="shrink-0" />
              Manual searches are temporary. Save a role to keep it in your
              workspace.
            </div>

            <button
              className="inline-flex min-h-[46px] items-center justify-center gap-[10px] rounded-xl border border-[#167a67] bg-[#167a67] px-[17px] text-sm font-semibold text-white transition hover:bg-[#105f51] disabled:cursor-wait disabled:opacity-65"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Searching…' : 'Search roles'}
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </section>

      {searched && (
        <section className="min-w-0">
          <div className="mb-[15px] flex items-end justify-between">
            <div>
              <span className="text-[9px] font-bold tracking-[1.45px] text-[#7c9189]">
                MATCHING OPPORTUNITIES
              </span>

              <h2 className="mt-[6px] font-[Manrope] text-[17px] font-bold tracking-[-0.45px] text-[#253531]">
                Search results
              </h2>
            </div>

            <span className="text-[11px] text-[#84918a]">
              {total.toLocaleString()} {total === 1 ? 'role' : 'roles'}
            </span>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-[13px] flex justify-between gap-3 rounded-lg border border-[#f1d5d0] bg-[#fff8f6] px-4 py-3 text-sm text-[#a34e42]"
            >
              <span>{error}</span>

              <button
                type="button"
                onClick={() => setError('')}
                className="shrink-0"
                aria-label="Dismiss error"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-[172px] flex-col items-center justify-center gap-2 rounded-[11px] border border-dashed border-[#dce5dc] bg-white/60 text-center">
              <div className="h-[23px] w-[23px] animate-spin rounded-full border-2 border-[#e2ece4] border-t-[#32836b]" />

              <strong className="font-[Manrope] text-[12px] font-bold text-[#50635a]">
                Looking across job boards
              </strong>

              <span className="text-[10px] text-[#89968f]">
                This can take a little while while sources respond.
              </span>
            </div>
          ) : (
            <>
              {!error && (
                <div className="mb-3 text-xs text-[#8a9690]">
                  Showing {total === 0 ? 0 : offset + 1}–{offset + jobs.length}{' '}
                  of {total.toLocaleString()} results
                </div>
              )}

              <JobList
                jobs={jobs}
                savedKeys={savedKeys}
                onSave={handleSave}
                onRemove={handleRemove}
              />
            </>
          )}

          {!loading && jobs.length > 0 && (
            <div className="flex justify-center gap-2 py-[18px]">
              <button
                type="button"
                className="inline-flex min-h-[36px] items-center justify-center gap-[6px] rounded-lg border border-[#e1e8e2] bg-white px-4 text-xs font-semibold text-[#52635b] transition hover:border-[#b9d5c5] hover:text-[#236d56] disabled:cursor-not-allowed disabled:opacity-40"
                disabled={offset === 0}
                onClick={() => void runSearch(Math.max(0, offset - limit))}
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                type="button"
                className="inline-flex min-h-[36px] items-center justify-center gap-[6px] rounded-lg border border-[#e1e8e2] bg-white px-4 text-xs font-semibold text-[#52635b] transition hover:border-[#b9d5c5] hover:text-[#236d56] disabled:cursor-not-allowed disabled:opacity-40"
                disabled={!hasMore}
                onClick={() => void runSearch(offset + limit)}
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
