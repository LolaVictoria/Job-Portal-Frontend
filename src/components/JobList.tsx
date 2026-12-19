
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
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-2xl text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          ⌕
        </div>

        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {emptyTitle}
        </h3>

        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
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
