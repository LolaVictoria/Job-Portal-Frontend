
import { useEffect, useState } from 'react'
import { Bookmark, Plus, RefreshCw, Trash2, X } from 'lucide-react'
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
  const [pendingDelete, setPendingDelete] = useState<SavedJob | null>(null)
  const [deleting, setDeleting] = useState(false)

  async function load() {
    setLoading(true)
    setError('')

    try {
      setJobs(await getSavedJobs())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load saved jobs.')
    } finally {
      setLoading(false)
    }
  }

  async function remove(job: Job) {
    const savedJob = job as SavedJob

    if (!savedJob.id) return

    setError('')
    setPendingDelete(savedJob)
  }

  async function confirmRemove() {
    if (!pendingDelete || deleting) return

    setDeleting(true)
    setError('')

    try {
      await deleteSavedJob(pendingDelete.id)
      setJobs(previous =>
        previous.filter(item => item.id !== pendingDelete.id)
      )
      setPendingDelete(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not remove this saved job.'
      )
    } finally {
      setDeleting(false)
    }
  }

  function handleSaved(job: SavedJob) {
    setJobs(previous => [
      job,
      ...previous.filter(
        item => item.id !== job.id && jobKey(item) !== jobKey(job)
      ),
    ])
    setShowAdd(false)
  }

  useEffect(() => {
    void load()
  }, [])

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-5 min-[761px]:flex-row min-[761px]:items-center min-[761px]:justify-between">
        <div className="min-w-0">
          <div className="mb-2 text-xs font-semibold tracking-[0.16em] text-blue-600">
            YOUR SHORTLIST
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Saved for later.
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Keep promising roles together, with a copy of each job description.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            <Plus size={16} />
            Add a job
          </button>
        </div>
      </header>

      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-semibold tracking-[0.14em] text-slate-500">
              BOOKMARKED ROLES
            </span>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              Your shortlist
            </h2>
          </div>

          <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {jobs.length} saved
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white">
            <div className="size-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
            <strong className="text-sm font-medium text-slate-600">
              Loading your shortlist
            </strong>
          </div>
        ) : (
          <JobList
            jobs={jobs.map(job => ({ ...job, saved_snapshot: true }))}
            savedKeys={new Set(jobs.map(jobKey))}
            onRemove={remove}
            emptyTitle="Nothing saved yet"
            emptyText="Save a role from Discover, paste a job URL, or add its details manually."
          />
        )}
      </section>

      <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-5 text-slate-500">
        <Bookmark size={15} className="mt-0.5 shrink-0 text-slate-400" />
        <p>
          Your saved job snapshots are stored in your database, not just in this
          browser.
        </p>
      </div>

      {showAdd && (
        <AddSavedJobModal
          onClose={() => setShowAdd(false)}
          onSaved={handleSaved}
        />
      )}

      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={event => {
            if (event.target === event.currentTarget && !deleting) {
              setPendingDelete(null)
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-saved-job-title"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Trash2 size={20} />
              </div>

              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={deleting}
                aria-label="Close confirmation"
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <h2
              id="delete-saved-job-title"
              className="text-lg font-semibold text-slate-900"
            >
              Remove saved job?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Are you sure you want to remove{' '}
              <strong className="font-semibold text-slate-800">
                {pendingDelete.title}
              </strong>{' '}
              from your saved jobs? This saved snapshot will be deleted.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void confirmRemove()}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting ? 'Removing…' : 'Remove job'}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
