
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
    <article className="flex min-w-0 flex-col gap-4 rounded-[11px] border border-[#e6ebe6] bg-white p-4 transition hover:border-[#d3e1d6] sm:flex-row sm:items-start sm:gap-[15px] sm:p-[18px]">
      <div className="flex h-[39px] w-[39px] shrink-0 items-center justify-center rounded-[9px] bg-[#edf5ef] font-[Manrope] text-[12px] font-bold text-[#34745d]">
        {initials(job.company || 'J')}
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-[9px] flex flex-wrap items-center gap-x-[10px] gap-y-[6px]">
          <span className="text-[9px] font-bold tracking-[0.8px] text-[#39775f]">
            {sourceName(job.source)}
          </span>

          {job.saved_at && (
            <span className="inline-flex items-center gap-1 text-[10px] text-[#8a9690]">
              <Clock3 size={12} />
              Saved {new Date(job.saved_at).toLocaleDateString()}
            </span>
          )}

          {!job.saved_at && job.created_at && (
            <span className="inline-flex items-center gap-1 text-[10px] text-[#8a9690]">
              <Clock3 size={12} />
              Added {new Date(job.created_at).toLocaleDateString()}
            </span>
          )}

          {job.saved_snapshot && job.snapshot_complete === false && (
            <span className="rounded-full border border-[#f0dfb9] bg-[#fff9eb] px-[8px] py-[3px] text-[9px] font-semibold text-[#98733b]">
              Incomplete snapshot
            </span>
          )}
        </div>

        {job.saved_snapshot && job.id ? (
          <Link
            className="block w-fit max-w-full break-words font-[Manrope] text-[14px] font-bold leading-snug tracking-[-0.3px] text-[#253531] transition hover:text-[#167a67]"
            to={`/saved/${job.id}`}
          >
            {job.title}
          </Link>
        ) : (
          <a
            className="block w-fit max-w-full break-words font-[Manrope] text-[14px] font-bold leading-snug tracking-[-0.3px] text-[#253531] transition hover:text-[#167a67]"
            href={externalUrl || undefined}
            target="_blank"
            rel="noreferrer"
          >
            {job.title}
          </a>
        )}

        <div className="mt-[5px] text-[11px] font-medium text-[#697a72]">
          {job.company}
        </div>

        <div className="mt-[10px] flex flex-wrap items-center gap-x-[13px] gap-y-[7px] text-[10px] text-[#84918a]">
          {job.location && (
            <span className="inline-flex items-center gap-[4px]">
              <MapPin size={13} />
              {job.location}
            </span>
          )}

          {job.employment_type && <span>{job.employment_type}</span>}

          {job.snapshot_complete && (
            <span className="inline-flex items-center gap-[4px]">
              <FileText size={12} />
              Description saved
            </span>
          )}
        </div>

        {message && (
          <div className="mt-[10px] rounded-[6px] border border-[#f1d5d0] bg-[#fff8f6] px-[10px] py-[8px] text-[10px] text-[#a34e42]">
            {message}
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-[7px] sm:justify-end">
        {(onSave || onRemove) && (
          <button
            type="button"
            className={`inline-flex h-[32px] w-[32px] items-center justify-center rounded-[7px] border transition disabled:cursor-wait disabled:opacity-50 ${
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
            className="inline-flex min-h-[32px] items-center gap-[5px] rounded-[7px] border border-[#e1e8e2] bg-white px-[10px] text-[10px] font-semibold text-[#52635b] transition hover:border-[#b9d5c5] hover:text-[#236d56]"
            to={`/saved/${job.id}`}
          >
            View snapshot
            <FileText size={13} />
          </Link>
        )}

        {externalUrl && (
          <a
            className="inline-flex min-h-[32px] items-center gap-[5px] rounded-[7px] border border-[#e1e8e2] bg-white px-[10px] text-[10px] font-semibold text-[#52635b] transition hover:border-[#b9d5c5] hover:text-[#236d56]"
            href={externalUrl}
            target="_blank"
            rel="noreferrer"
          >
            View role
            <ExternalLink size={13} />
          </a>
        )}
      </div>
    </article>
  )
}
