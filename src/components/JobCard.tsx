
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  MapPin,
  Clock3,
  FileText,
  Trash2,
} from 'lucide-react'
import type { Job } from '../types'

function sourceName(source: string) {
  const names: Record<string, string> = {
    workday: 'Workday',
    greenhouse: 'Greenhouse',
    lever: 'Lever',
    ashby: 'Ashby',
    workable: 'Workable',
    recruitee: 'Recruitee',
    personio: 'Personio',
    rippling: 'Rippling',
    hiretik: 'HireTik',
    manual: 'Manual entry',
  }

  return names[source?.toLowerCase()] || source || 'Other'
}

function initials(company: string) {
  return company
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase()
}

type Props = {
  job: Job
  saved?: boolean
  onSave?: (job: Job) => Promise<void> | void
  onRemove?: () => Promise<void> | void
}

export default function JobCard({
  job,
  saved = false,
  onSave,
  onRemove,
}: Props) {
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
      setMessage(
        error instanceof Error ? error.message : 'Something went wrong.',
      )
    } finally {
      setBusy(false)
    }
  }

  const externalUrl =
    job.application_url || job.url || job.original_url || ''

  const isSavedJobCard = Boolean(job.saved_snapshot && job.id && onRemove)

  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-xl border border-[#e7ebe7] bg-white p-4 transition-colors hover:border-[#d3e1d6] sm:flex-row sm:items-start sm:gap-4 sm:p-5">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#edf5f0] font-[Manrope] text-xs font-bold text-[#34745d]">
        {initials(job.company || 'J')}
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="text-[10px] font-bold tracking-[0.08em] text-[#39775f]">
            {sourceName(job.source)}
          </span>

          {job.saved_at && (
            <span className="inline-flex items-center gap-1 text-xs text-[#8a9690]">
              <Clock3 size={13} />
              Saved {new Date(job.saved_at).toLocaleDateString()}
            </span>
          )}

          {!job.saved_at && job.created_at && (
            <span className="inline-flex items-center gap-1 text-xs text-[#8a9690]">
              <Clock3 size={13} />
              Added {new Date(job.created_at).toLocaleDateString()}
            </span>
          )}

          {job.saved_snapshot && job.snapshot_complete === false && (
            <span className="rounded-full border border-[#f0dfb9] bg-[#fff9eb] px-2.5 py-1 text-[10px] font-semibold text-[#98733b]">
              Incomplete snapshot
            </span>
          )}
        </div>

        {job.saved_snapshot && job.id ? (
          <Link
            className="block w-fit max-w-full break-words font-[Manrope] text-sm font-bold leading-snug tracking-tight text-[#20332e] transition-colors hover:text-[#167a67]"
            to={`/saved/${job.id}`}
          >
            {job.title}
          </Link>
        ) : (
          <a
            className="block w-fit max-w-full break-words font-[Manrope] text-sm font-bold leading-snug tracking-tight text-[#20332e] transition-colors hover:text-[#167a67]"
            href={externalUrl || undefined}
            target="_blank"
            rel="noreferrer"
          >
            {job.title}
          </a>
        )}

        <div className="mt-1.5 text-xs font-medium text-[#697a72]">
          {job.company}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#84918a]">
          {job.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} />
              {job.location}
            </span>
          )}

          {job.employment_type && <span>{job.employment_type}</span>}

          {job.snapshot_complete && (
            <span className="inline-flex items-center gap-1">
              <FileText size={13} />
              Description saved
            </span>
          )}
        </div>

        {message && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-[#f1d5d0] bg-[#fff8f6] px-3 py-2 text-xs text-[#a34e42]"
          >
            {message}
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
        {(onSave || onRemove) && (
          <button
            type="button"
            className={`inline-flex size-9 items-center justify-center rounded-lg border transition-colors disabled:cursor-wait disabled:opacity-50 ${
              isSavedJobCard
                ? 'border-[#f0d4d0] bg-white text-[#bd6258] hover:border-[#dca9a2] hover:bg-[#fff6f4] hover:text-[#a84439]'
                : saved
                  ? 'border-[#b9d9c8] bg-[#edf6f0] text-[#167a67]'
                  : 'border-[#e1e8e2] bg-white text-[#718078] hover:border-[#b9d5c5] hover:bg-[#f5faf6] hover:text-[#236d56]'
            }`}
            onClick={handleSave}
            disabled={busy}
            title={isSavedJobCard ? 'Delete saved job' : saved ? 'Remove saved job' : 'Save job'}
            aria-label={isSavedJobCard ? 'Delete saved job' : saved ? 'Remove saved job' : 'Save job'}
          >
            {isSavedJobCard ? (
              <Trash2 size={16} />
            ) : saved ? (
              <BookmarkCheck size={17} />
            ) : (
              <Bookmark size={17} />
            )}
          </button>
        )}

        {job.saved_snapshot && job.id && (
          <Link
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#e1e8e2] bg-white px-3 text-xs font-semibold text-[#52635b] transition-colors hover:border-[#b9d5c5] hover:text-[#236d56]"
            to={`/saved/${job.id}`}
          >
            View snapshot
            <FileText size={14} />
          </Link>
        )}

        {externalUrl && (
          <a
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#e1e8e2] bg-white px-3 text-xs font-semibold text-[#52635b] transition-colors hover:border-[#b9d5c5] hover:text-[#236d56]"
            href={externalUrl}
            target="_blank"
            rel="noreferrer"
          >
            View role
            <ExternalLink size={14} />
          </a>
        )}
      </div>
    </article>
  )
}
