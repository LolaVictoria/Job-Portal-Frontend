
import { useEffect, useState } from 'react'
import { RefreshCw, SlidersHorizontal, ChevronDown } from 'lucide-react'

import {
  getScheduledJobs,
  getSavedJobs,
  saveJob,
  deleteSavedJob,
} from '../lib/api'

import type { AlertSeniority } from '../lib/api'
import type { Job } from '../types'

import JobList from '../components/JobList'
import TagInput from '../components/ui/TagInput'

function jobKey(job: Job) {
  return `${job.source}:${job.original_url || job.url}`
}

const SENIORITY_OPTIONS: { value: AlertSeniority; label: string }[] = [
  { value: 'all', label: 'All seniority levels' },
  { value: 'internship', label: 'Internship' },
  { value: 'entry', label: 'Entry level' },
  { value: 'junior', label: 'Junior' },
  { value: 'mid', label: 'Mid-level' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead / Principal' },
  { value: 'manager', label: 'Manager' },
  { value: 'director', label: 'Director' },
]

const fieldClassName =
  'h-[46px] w-full rounded-xl border border-[#e2e8e3] bg-white px-3.5 text-sm text-[#34443e] outline-none transition focus:border-[#8bbca8] focus:ring-[3px] focus:ring-[#edf6f0]'

const labelClassName =
  'grid gap-2 text-xs font-medium text-[#52635b]'

export default function Scheduled() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [offset, setOffset] = useState(0)

  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const [seniority, setSeniority] = useState<AlertSeniority>('all')
  const [excludeKeywords, setExcludeKeywords] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)

  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set())
  const [savedIds, setSavedIds] = useState<Map<string, number>>(new Map())

  const limit = 25

  const activeFilterCount =
    Number(Boolean(dateFrom)) +
    Number(Boolean(dateTo)) +
    Number(seniority !== 'all') +
    Number(excludeKeywords.length > 0)

  async function load(nextOffset = 0) {
    setLoading(true)
    setError('')
    setOffset(nextOffset)

    try {
      const result = await getScheduledJobs({
        limit,
        offset: nextOffset,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        seniority,
        exclude_keywords: excludeKeywords,
      })

      setJobs(result.items)
      setTotal(result.total)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load scheduled jobs.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function loadSavedJobs() {
    try {
      const savedJobs = await getSavedJobs()

      setSavedKeys(new Set(savedJobs.map(jobKey)))

      setSavedIds(
        new Map(
          savedJobs.map(job => [jobKey(job), job.id]),
        ),
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not load your saved jobs.',
      )
    }
  }

  useEffect(() => {
    void load(0)
    void loadSavedJobs()
  }, [])

  async function handleSave(job: Job) {
    const saved = await saveJob(job)
    const key = jobKey(job)

    setSavedKeys(previous => {
      const next = new Set(previous)
      next.add(key)
      return next
    })

    setSavedIds(previous => {
      const next = new Map(previous)
      next.set(key, saved.id)
      return next
    })
  }

  async function handleRemove(job: Job) {
    const key = jobKey(job)
    const savedId = savedIds.get(key)

    if (!savedId) {
      throw new Error('Could not find this saved job. Refresh and try again.')
    }

    await deleteSavedJob(savedId)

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

  function applyFilters() {
    setShowFilters(false)
    void load(0)
  }

  function clearFilters() {
    setDateFrom('')
    setDateTo('')
    setSeniority('all')
    setExcludeKeywords([])
    setShowFilters(false)

    setOffset(0)
    setLoading(true)
    setError('')

    getScheduledJobs({
      limit,
      offset: 0,
      seniority: 'all',
    })
      .then(result => {
        setJobs(result.items)
        setTotal(result.total)
      })
      .catch(err => {
        setError(
          err instanceof Error
            ? err.message
            : 'Could not load scheduled jobs.',
        )
      })
      .finally(() => setLoading(false))
  }

  return (
    <div className="grid gap-[30px]">
      <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="mt-[10px] mb-[7px] font-[Manrope] text-[29px] font-bold tracking-[-1.7px] text-[#1c2c29] sm:text-[36px]">
            Job alerts.
          </h1>

          <p className="text-[13px] leading-relaxed text-[#7d8986]">
            Roles collected daily by your scheduled workflow.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[#e1e8e2] bg-white px-4 text-xs font-semibold text-[#52635b] transition hover:border-[#b9d5c5] hover:text-[#236d56] disabled:cursor-wait disabled:opacity-65"
          onClick={() => {
            void load(offset)
            void loadSavedJobs()
          }}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <section className="min-w-0">
        <div className="mb-[15px] flex items-end justify-between">
          <div>
            <span className="text-[9px] font-bold tracking-[1.45px] text-[#7c9189]">
              COLLECTED ROLES
            </span>

            <h2 className="mt-[6px] font-[Manrope] text-[17px] font-bold tracking-[-0.45px] text-[#253531]">
              Your alert feed
            </h2>
          </div>

          <span className="text-[11px] text-[#84918a]">
            {total.toLocaleString()} roles
          </span>
        </div>

        <div className="mb-4 overflow-hidden rounded-xl border border-[#e6ebe6] bg-white">
          <button
            type="button"
            onClick={() => setShowFilters(value => !value)}
            aria-expanded={showFilters}
            className="flex min-h-[58px] w-full items-center justify-between gap-4 px-4 text-left transition hover:bg-[#fbfcfb] sm:px-5"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#edf5f0] text-[#167a67]">
                <SlidersHorizontal size={17} />
              </span>

              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[#34443e]">
                  Filter jobs
                </span>
                <span className="mt-0.5 block text-xs text-[#8a9690]">
                  Narrow your collected jobs by date, seniority or keywords.
                </span>
              </span>

              {activeFilterCount > 0 && (
                <span className="shrink-0 rounded-full bg-[#edf5f0] px-2.5 py-1 text-[11px] font-semibold text-[#167a67]">
                  {activeFilterCount} active
                </span>
              )}
            </span>

            <ChevronDown
              size={18}
              className={`shrink-0 text-[#84918a] transition-transform ${
                showFilters ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showFilters && (
            <div className="grid gap-4 border-t border-[#edf0ed] p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClassName}>
                  Date from
                  <input
                    type="date"
                    value={dateFrom}
                    max={dateTo || undefined}
                    onChange={event => setDateFrom(event.target.value)}
                    className={fieldClassName}
                  />
                </label>

                <label className={labelClassName}>
                  Date to
                  <input
                    type="date"
                    value={dateTo}
                    min={dateFrom || undefined}
                    onChange={event => setDateTo(event.target.value)}
                    className={fieldClassName}
                  />
                </label>
              </div>

              <label className={labelClassName}>
                Seniority
                <select
                  value={seniority}
                  onChange={event =>
                    setSeniority(event.target.value as AlertSeniority)
                  }
                  className={fieldClassName}
                >
                  {SENIORITY_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <TagInput
                label="Exclude keywords"
                value={excludeKeywords}
                onChange={setExcludeKeywords}
                maxItems={20}
                placeholder="Type a keyword and press Enter"
                hint="Jobs containing any of these keywords will be excluded from your feed."
              />

              <div className="flex flex-col gap-2 border-t border-[#edf0ed] pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={applyFilters}
                  disabled={loading}
                  className="min-h-[46px] flex-1 rounded-xl border border-[#167a67] bg-[#167a67] px-4 text-sm font-semibold text-white transition hover:bg-[#105f51] disabled:cursor-wait disabled:opacity-65 sm:flex-none"
                >
                  Apply filters
                </button>

                <button
                  type="button"
                  onClick={clearFilters}
                  disabled={
                    loading ||
                    (!dateFrom &&
                      !dateTo &&
                      seniority === 'all' &&
                      excludeKeywords.length === 0)
                  }
                  className="min-h-[46px] rounded-xl border border-[#e1e8e2] bg-white px-4 text-sm font-semibold text-[#52635b] transition hover:border-[#b9d5c5] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Clear filters
                </button>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-[13px] rounded-lg border border-[#f1d5d0] bg-[#fff8f6] px-4 py-3 text-sm text-[#a34e42]">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="mb-3 flex items-center justify-between text-xs text-[#8a9690]">
            <span>
              Showing {total === 0 ? 0 : offset + 1}–{offset + jobs.length} of{' '}
              {total.toLocaleString()} results
            </span>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[172px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#dce5dc] bg-white/60 text-center">
            <div className="h-[23px] w-[23px] animate-spin rounded-full border-2 border-[#e2ece4] border-t-[#32836b]" />

            <strong className="font-[Manrope] text-xs font-bold text-[#50635a]">
              Loading your alert feed
            </strong>
          </div>
        ) : (
          <JobList
            jobs={jobs}
            savedKeys={savedKeys}
            onSave={handleSave}
            onRemove={handleRemove}
            emptyTitle="No collected jobs yet"
            emptyText="Your scheduled workflow will add matching roles here."
          />
        )}

        {!loading && jobs.length > 0 && (
          <div className="flex justify-center gap-2 py-[18px]">
            <button
              type="button"
              className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#e1e8e2] bg-white px-4 text-xs font-semibold text-[#52635b] transition hover:border-[#b9d5c5] hover:text-[#236d56] disabled:cursor-not-allowed disabled:opacity-40"
              disabled={offset === 0}
              onClick={() => void load(Math.max(0, offset - limit))}
            >
              Previous
            </button>

            <button
              type="button"
              className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#e1e8e2] bg-white px-4 text-xs font-semibold text-[#52635b] transition hover:border-[#b9d5c5] hover:text-[#236d56] disabled:cursor-not-allowed disabled:opacity-40"
              disabled={offset + limit >= total}
              onClick={() => void load(offset + limit)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
