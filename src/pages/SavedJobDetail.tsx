
import { createElement, Fragment, type ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ExternalLink,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  AlertTriangle,
  FileText,
} from 'lucide-react'
import { getSavedJob } from '../lib/api'
import type { Job } from '../types'

const allowedTags = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'ul',
  'ol',
  'li',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'blockquote',
  'a',
  'div',
  'span',
])

function decodeHtml(value: string) {
  let decoded = value

  // Some job sources store HTML that has been escaped more than once.
  for (let i = 0; i < 3; i += 1) {
    const textarea = document.createElement('textarea')
    textarea.innerHTML = decoded

    const next = textarea.value

    if (next === decoded) break
    decoded = next
  }

  return decoded
}

function safeHref(value: string | null) {
  if (!value) return undefined

  try {
    const url = new URL(value, window.location.origin)

    if (['http:', 'https:', 'mailto:'].includes(url.protocol)) {
      return url.href
    }
  } catch {
    return undefined
  }

  return undefined
}

function renderHtmlNode(node: Node, key: string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null
  }

  const element = node as Element
  const tag = element.tagName.toLowerCase()

  // Do not render scripts, styles, embedded content, or other unsupported elements.
  if (
    ['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math'].includes(tag)
  ) {
    return null
  }

  const children = Array.from(element.childNodes).map((child, index) =>
    renderHtmlNode(child, `${key}-${index}`)
  )

  if (!allowedTags.has(tag)) {
    return createElement(Fragment, { key }, ...children)
  }

  const classNames: Record<string, string> = {
    p: 'mb-4 text-sm leading-7 text-slate-600 last:mb-0',
    ul: 'mb-4 list-disc space-y-2 pl-6 text-sm leading-7 text-slate-600',
    ol: 'mb-4 list-decimal space-y-2 pl-6 text-sm leading-7 text-slate-600',
    li: 'pl-1',
    h1: 'mb-3 mt-6 text-xl font-semibold text-slate-900 first:mt-0',
    h2: 'mb-3 mt-6 text-lg font-semibold text-slate-900 first:mt-0',
    h3: 'mb-3 mt-5 text-base font-semibold text-slate-900 first:mt-0',
    h4: 'mb-2 mt-4 text-sm font-semibold text-slate-900',
    h5: 'mb-2 mt-4 text-sm font-semibold text-slate-900',
    h6: 'mb-2 mt-4 text-sm font-semibold text-slate-900',
    blockquote:
      'my-4 border-l-2 border-slate-300 pl-4 text-sm italic leading-7 text-slate-600',
    a: 'text-blue-600 underline underline-offset-2 hover:text-blue-700',
  }

  if (tag === 'br') {
    return createElement('br', { key })
  }

  if (tag === 'a') {
    const href = safeHref(element.getAttribute('href'))

    if (!href) {
      return createElement(Fragment, { key }, ...children)
    }

    return createElement(
      'a',
      {
        key,
        href,
        target: '_blank',
        rel: 'noopener noreferrer',
        className: classNames.a,
      },
      ...children
    )
  }

  return createElement(
    tag,
    {
      key,
      className: classNames[tag],
    },
    ...children
  )
}

function FormattedContent({ value }: { value?: string }) {
  if (!value?.trim()) return null

  const decoded = decodeHtml(value)
  const parsed = new DOMParser().parseFromString(decoded, 'text/html')

  return (
    <div className="break-words">
      {Array.from(parsed.body.childNodes).map((node, index) =>
        renderHtmlNode(node, `content-${index}`)
      )}
    </div>
  )
}

function DetailSection({
  title,
  value,
}: {
  title: string
  value?: string
}) {
  if (!value?.trim()) return null

  return (
    <section className="border-b border-slate-200 py-6 last:border-b-0">
      <h3 className="mb-3 text-sm font-semibold text-slate-900">
        {title}
      </h3>

      <FormattedContent value={value} />
    </section>
  )
}

export default function SavedJobDetail() {
  const { id } = useParams()
  const [job, setJob] = useState<(Job & { id: number }) | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      if (!id || !/^\d+$/.test(id)) {
        setError('Invalid saved job.')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      try {
        const result = await getSavedJob(Number(id))

        if (active) setJob(result)
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not load this saved job.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-3">
        <div className="size-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
        <strong className="text-sm font-medium text-slate-600">
          Loading saved job snapshot
        </strong>
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="flex flex-col gap-5">
        <Link
          className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-blue-600"
          to="/saved"
        >
          <ArrowLeft size={15} />
          Back to saved jobs
        </Link>

        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error || 'Saved job not found.'}
        </div>
      </div>
    )
  }

  const applicationUrl = job.application_url || job.original_url || job.url
  const missing = Array.isArray(job.missing_fields) ? job.missing_fields : []
  const savedDate = job.saved_at
    ? new Date(job.saved_at).toLocaleString()
    : ''

  return (
    <div className="flex flex-col gap-6">
      <Link
        className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-blue-600"
        to="/saved"
      >
        <ArrowLeft size={15} />
        Back to saved jobs
      </Link>

      <header className="flex flex-col gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-semibold text-blue-700 sm:size-14 sm:text-base">
            {job.company
              .split(/\s+/)
              .slice(0, 2)
              .map(part => part[0])
              .join('')
              .toUpperCase()}
          </div>

          <div className="min-w-0">
            <div className="mb-2 text-xs font-semibold tracking-[0.14em] text-blue-600">
              SAVED JOB SNAPSHOT
            </div>

            <h1 className="break-words text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              {job.title}
            </h1>

            <p className="mt-1 text-sm font-medium text-slate-600">
              {job.company}
            </p>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
              {job.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} />
                  {job.location}
                </span>
              )}

              {job.employment_type && (
                <span className="inline-flex items-center gap-1.5">
                  <BriefcaseBusiness size={14} />
                  {job.employment_type}
                </span>
              )}

              {savedDate && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={14} />
                  Saved {savedDate}
                </span>
              )}
            </div>
          </div>
        </div>

        {applicationUrl && (
          <a
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            href={applicationUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open original posting
            <ExternalLink size={15} />
          </a>
        )}
      </header>

      {job.snapshot_complete === false && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />

          <div className="min-w-0">
            <strong className="text-sm font-semibold">
              This snapshot is incomplete.
            </strong>

            <p className="mt-1 text-sm leading-6 text-amber-800">
              {missing.length
                ? `Missing details: ${missing.join(', ')}.`
                : 'Some job details were not available when this job was saved.'}{' '}
              The information below is what was captured at the time of saving.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <main className="min-w-0 rounded-xl border border-slate-200 bg-white px-5 sm:px-6">
          <DetailSection
            title="Full job description"
            value={job.description}
          />

          <DetailSection
            title="Responsibilities"
            value={job.responsibilities}
          />

          <DetailSection
            title="Qualifications"
            value={job.qualifications}
          />

          <DetailSection
            title="Skills, tools and technologies"
            value={job.skills}
          />

          <DetailSection
            title="Experience requirements"
            value={job.experience_requirements}
          />

          <DetailSection
            title="Education requirements"
            value={job.education_requirements}
          />

          {!job.description && (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <FileText size={22} />
              </div>

              <h3 className="text-sm font-semibold text-slate-800">
                No description was captured
              </h3>

              <p className="max-w-sm text-sm leading-6 text-slate-500">
                The original posting may no longer be available, or the source
                did not expose its description.
              </p>
            </div>
          )}
        </main>

        <aside className="flex flex-col gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">
              Job details
            </h3>

            <div className="flex flex-col gap-4">
              <div>
                <span className="block text-xs text-slate-500">
                  Work arrangement
                </span>
                <strong className="mt-1 block break-words text-sm font-medium text-slate-800">
                  {job.work_arrangement || 'Not specified'}
                </strong>
              </div>

              <div>
                <span className="block text-xs text-slate-500">
                  Employment type
                </span>
                <strong className="mt-1 block break-words text-sm font-medium text-slate-800">
                  {job.employment_type || 'Not specified'}
                </strong>
              </div>

              <div>
                <span className="block text-xs text-slate-500">
                  Salary
                </span>
                <strong className="mt-1 block break-words text-sm font-medium text-slate-800">
                  {job.salary || 'Not listed'}
                </strong>
              </div>

              <div>
                <span className="block text-xs text-slate-500">
                  Source
                </span>
                <strong className="mt-1 block break-words text-sm font-medium text-slate-800">
                  {job.source || 'Manual'}
                </strong>
              </div>
            </div>
          </div>

          {job.original_url && (
            <a
              className="inline-flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:border-blue-200 hover:text-blue-600"
              href={job.original_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Original job URL
              <ExternalLink size={14} />
            </a>
          )}
        </aside>
      </div>
    </div>
  )
}
