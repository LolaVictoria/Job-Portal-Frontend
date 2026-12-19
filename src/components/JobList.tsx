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
  jobs, savedKeys = new Set(), onSave, onRemove,
  emptyTitle = 'No roles found', emptyText = 'Try a broader search or adjust your filters.',
}: Props) {
  if (!jobs.length) {
    return <div className="empty-state"><div className="empty-icon">⌕</div><h3>{emptyTitle}</h3><p>{emptyText}</p></div>
  }

  return (
    <div className="job-list">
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
