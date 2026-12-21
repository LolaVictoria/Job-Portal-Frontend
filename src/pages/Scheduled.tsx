
import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'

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

  const [savedKeys, setSavedKeys] = useState<Set<string>>(new Set())
  const [savedIds, setSavedIds] = useState<Map<string, number>>(new Map())

  const limit = 25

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

  function clearFilters() {
    setDateFrom('')
    setDateTo('')
    setSeniority('all')
    setExcludeKeywords([])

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
            Roles collected by your six-hour scheduled workflow.
          </p>
        </div>

        <button
          className="inline-flex min-h-[36px] items-center justify-center gap-[6px] rounded-[7px] border border-[#e1e8e2] bg-white px-[13px] text-[10px] font-semibold text-[#52635b] transition hover:border-[#b9d5c5] hover:text-[#236d56] disabled:cursor-wait disabled:opacity-65"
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

        <div className="mb-4 grid gap-4 rounded-[11px] border border-[#e6ebe6] bg-white p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-2 text-[9px] font-bold tracking-[1px] text-[#7d8c85]">
              DATE FROM
              <input
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={event => setDateFrom(event.target.value)}
                className="h-[40px] w-full rounded-[7px] border border-[#e2e8e3] bg-white px-3 text-[11px] text-[#34443e] outline-none focus:border-[#8bbca8] focus:ring-[3px] focus:ring-[#edf6f0]"
              />
            </label>

            <label className="grid gap-2 text-[9px] font-bold tracking-[1px] text-[#7d8c85]">
              DATE TO
              <input
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={event => setDateTo(event.target.value)}
                className="h-[40px] w-full rounded-[7px] border border-[#e2e8e3] bg-white px-3 text-[11px] text-[#34443e] outline-none focus:border-[#8bbca8] focus:ring-[3px] focus:ring-[#edf6f0]"
              />
            </label>
          </div>

          <label className="grid gap-2 text-[9px] font-bold tracking-[1px] text-[#7d8c85]">
            SENIORITY
            <select
              value={seniority}
              onChange={event =>
                setSeniority(event.target.value as AlertSeniority)
              }
              className="h-[40px] w-full rounded-[7px] border border-[#e2e8e3] bg-white px-3 text-[11px] font-medium text-[#34443e] outline-none focus:border-[#8bbca8] focus:ring-[3px] focus:ring-[#edf6f0]"
            >
              {SENIORITY_OPTIONS.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-2">
            <TagInput
              label="EXCLUDE KEYWORDS"
              value={excludeKeywords}
              onChange={setExcludeKeywords}
              maxItems={20}
              placeholder="Type a keyword and press Enter"
              hint="Jobs containing any of these keywords will be excluded from your feed."
            />
          </div>

          <div className="flex flex-col gap-2 border-t border-[#edf0ed] pt-3 sm:flex-row sm:justify-end">
            <button
              onClick={() => void load(0)}
              disabled={loading}
              className="min-h-[40px] flex-1 rounded-[7px] border border-[#167a67] bg-[#167a67] px-4 text-[10px] font-semibold text-white transition hover:bg-[#105f51] disabled:opacity-65 sm:flex-none"
            >
              Apply filters
            </button>

            <button
              onClick={clearFilters}
              disabled={
                loading ||
                (!dateFrom &&
                  !dateTo &&
                  seniority === 'all' &&
                  excludeKeywords.length === 0)
              }
              className="min-h-[40px] rounded-[7px] border border-[#e1e8e2] bg-white px-4 text-[10px] font-semibold text-[#52635b] hover:border-[#b9d5c5] disabled:opacity-40"
            >
              Clear filters
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-[13px] rounded-[7px] border border-[#f1d5d0] bg-[#fff8f6] px-[13px] py-[11px] text-[11px] text-[#a34e42]">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="mb-3 flex items-center justify-between text-[10px] text-[#8a9690]">
            <span>
              Showing {total === 0 ? 0 : offset + 1}–{offset + jobs.length} of{' '}
              {total.toLocaleString()} results
            </span>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[172px] flex-col items-center justify-center gap-2 rounded-[11px] border border-dashed border-[#dce5dc] bg-white/60 text-center">
            <div className="h-[23px] w-[23px] animate-spin rounded-full border-2 border-[#e2ece4] border-t-[#32836b]" />

            <strong className="font-[Manrope] text-[12px] font-bold text-[#50635a]">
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
          <div className="flex justify-center gap-[7px] py-[18px]">
            <button
              className="inline-flex min-h-[33px] items-center justify-center rounded-[7px] border border-[#e1e8e2] bg-white px-[14px] text-[10px] font-semibold text-[#52635b] hover:border-[#b9d5c5] hover:text-[#236d56] disabled:cursor-not-allowed disabled:opacity-40"
              disabled={offset === 0}
              onClick={() => void load(Math.max(0, offset - limit))}
            >
              Previous
            </button>

            <button
              className="inline-flex min-h-[33px] items-center justify-center rounded-[7px] border border-[#e1e8e2] bg-white px-[14px] text-[10px] font-semibold text-[#52635b] hover:border-[#b9d5c5] hover:text-[#236d56] disabled:cursor-not-allowed disabled:opacity-40"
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
