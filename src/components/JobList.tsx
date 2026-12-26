
import type { Job } from '../types'
import JobCard from './JobCard'

type Props = {
  jobs: Job[]
  savedKeys?: Set<string>
  onSave?: (job: Job) => Promise<void> | void
  onRemove?: (job: Job) => Promise<void> | void
  emptyTitle?: string
  emptyText?: string
}

export default function JobList({
  jobs,
  savedKeys = new Set(),
  onSave,
  onRemove,
  emptyTitle = 'No roles found',
  emptyText = 'Try a broader search or adjust your filters.',
}: Props) {
  if (!jobs.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#dce5df] bg-white px-6 py-14 text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-[#edf5f0] text-2xl text-[#7d8986]">
          ⌕
        </div>

        <h3 className="text-base font-semibold text-[#20332e]">
          {emptyTitle}
        </h3>

        <p className="mt-2 max-w-sm text-sm leading-6 text-[#7d8986]">
          {emptyText}
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {jobs.map((job, index) => {
        const key = `${job.source}:${job.original_url || job.url || index}`
        const isSaved = savedKeys.has(key)

        return (
          <JobCard
            key={job.id ?? key}
            job={job}
            saved={isSaved}
            onSave={onSave}
            onRemove={onRemove ? () => onRemove(job) : undefined}
          />
        )
      })}
    </div>
  )
}
