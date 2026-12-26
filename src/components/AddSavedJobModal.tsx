
import { useState, type FormEvent } from 'react'
import {
  X,
  Link2,
  FileEdit,
  ArrowRight,
  Save,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'

import { extractJobFromUrl, saveJob } from '../lib/api'
import type { Job, SavedJobFields } from '../types'

type Mode = 'url' | 'manual'

type Props = {
  onClose: () => void
  onSaved: (job: Job & { id: number }) => void
}

const emptyFields: SavedJobFields = {
  title: '',
  company: '',
  location: '',
  description: '',
  responsibilities: '',
  qualifications: '',
  skills: '',
  experience_requirements: '',
  education_requirements: '',
  employment_type: '',
  work_arrangement: '',
  salary: '',
  original_url: '',
  application_url: '',
  url: '',
  source: 'manual',
  missing_fields: [],
}

const fieldLabels: Array<{
  key: keyof SavedJobFields
  label: string
  multiline?: boolean
  placeholder?: string
}> = [
  { key: 'title', label: 'Job title', placeholder: 'e.g. Backend Engineer' },
  { key: 'company', label: 'Company', placeholder: 'Company name' },
  { key: 'location', label: 'Location', placeholder: 'City, country or remote' },
  {
    key: 'description',
    label: 'Full job description',
    multiline: true,
    placeholder: 'Paste the complete job description here…',
  },
  { key: 'responsibilities', label: 'Responsibilities', multiline: true },
  { key: 'qualifications', label: 'Qualifications', multiline: true },
  { key: 'skills', label: 'Skills and tools', multiline: true },
  {
    key: 'experience_requirements',
    label: 'Experience requirements',
    multiline: true,
  },
  {
    key: 'education_requirements',
    label: 'Education requirements',
    multiline: true,
  },
  {
    key: 'employment_type',
    label: 'Employment type',
    placeholder: 'Full-time, contract…',
  },
  {
    key: 'work_arrangement',
    label: 'Work arrangement',
    placeholder: 'Remote, hybrid or onsite',
  },
  { key: 'salary', label: 'Salary', placeholder: 'If listed' },
]

const fieldClass =
  'w-full min-w-0 min-h-[46px] rounded-xl border border-[#e2e9e4] bg-white px-3.5 py-3 text-sm leading-relaxed text-[#34443e] outline-none transition placeholder:text-[#aab4ae] focus:border-[#8bbca8] focus:ring-[3px] focus:ring-[#edf6f0]'

const labelClass = 'text-xs font-medium text-[#53635c]'

export default function AddSavedJobModal({ onClose, onSaved }: Props) {
  const [mode, setMode] = useState<Mode>('url')
  const [url, setUrl] = useState('')
  const [fields, setFields] = useState<SavedJobFields>(emptyFields)
  const [extracting, setExtracting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  function update<K extends keyof SavedJobFields>(
    key: K,
    value: SavedJobFields[K],
  ) {
    setFields(previous => ({ ...previous, [key]: value }))
  }

  function switchToManual() {
    const enteredUrl = url.trim()

    if (enteredUrl) {
      setFields(previous => ({
        ...previous,
        url: previous.url || enteredUrl,
        original_url: previous.original_url || enteredUrl,
        application_url: previous.application_url || enteredUrl,
      }))
    }

    setMode('manual')
    setError('')
    setNotice('')
  }

  async function handleExtract(event: FormEvent) {
    event.preventDefault()

    if (!url.trim()) {
      setError('Paste the job posting URL first.')
      return
    }

    setExtracting(true)
    setError('')
    setNotice('')

    try {
      const result = await extractJobFromUrl(url.trim())

      const extracted = {
        ...emptyFields,
        ...result.job,
        url: url.trim(),
        original_url: result.job.original_url || url.trim(),
        application_url:
          result.job.application_url ||
          result.job.final_url ||
          url.trim(),
        missing_fields: result.missing_fields || [],
      }

      setFields(extracted)
      setNotice(
        result.extraction_succeeded
          ? 'We found the job details. Review them before saving.'
          : 'Some important details could not be extracted. Complete them manually before saving.',
      )
      setMode('manual')
    } catch (err) {
      setFields(previous => ({
        ...previous,
        url: url.trim(),
        original_url: url.trim(),
        application_url: url.trim(),
      }))
      setMode('manual')
      setError(
        err instanceof Error
          ? err.message
          : 'We could not extract this job posting. Enter the details manually.',
      )
      setNotice(
        'Nothing has been saved yet. Complete the job details below and save when ready.',
      )
    } finally {
      setExtracting(false)
    }
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault()

    if (!fields.title.trim() || !fields.company.trim()) {
      setError('Job title and company are required.')
      return
    }

    setSaving(true)
    setError('')

    if (!fields.description.trim()) {
      setNotice(
        'This job will be saved as an incomplete snapshot because no full description was provided.',
      )
    }

    try {
      const payload = {
        ...fields,
        title: fields.title.trim(),
        company: fields.company.trim(),
        url: fields.original_url || fields.url,
        source: fields.source || 'manual',
      }

      const saved = await saveJob(payload)
      onSaved(saved)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save this job.',
      )
    } finally {
      setSaving(false)
    }
  }

  const tabClass = (active: boolean) =>
    [
      'inline-flex h-[42px] items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors',
      active
        ? 'border-[#dce9df] bg-[#f1f7f2] text-[#246b56]'
        : 'border-transparent bg-transparent text-[#7d8986] hover:bg-[#f6f8f6]',
    ].join(' ')

  const buttonClass =
    'inline-flex h-[46px] items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors disabled:cursor-wait disabled:opacity-60'

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-[rgba(17,34,30,0.48)] p-2.5 sm:p-5"
      role="presentation"
      onMouseDown={event => {
        if (event.target === event.currentTarget && !saving && !extracting) {
          onClose()
        }
      }}
    >
      <section
        className="my-auto flex max-h-[calc(100vh-20px)] w-full max-w-[760px] flex-col overflow-hidden rounded-2xl border border-[#e5ebe5] bg-white shadow-[0_24px_80px_rgba(15,35,28,0.22)] sm:max-h-[min(90vh,900px)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-job-title"
      >
        <header className="flex justify-between gap-4 border-b border-[#edf0ed] px-4 py-4 sm:px-6 sm:py-6">
          <div className="min-w-0">
            <span className="text-xs font-semibold tracking-[0.14em] text-[#7c9189]">
              YOUR SHORTLIST
            </span>
            <h2
              id="add-job-title"
              className="mt-1.5 text-xl font-semibold tracking-tight text-[#20332e] sm:text-2xl"
            >
              Add a saved job
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#7d8986]">
              Save a job posting and keep a copy of its details in your
              workspace.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving || extracting}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#e5ebe5] bg-white text-[#64736d] transition-colors hover:bg-[#f6f8f6] disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex gap-1.5 px-4 pt-3 sm:px-6">
          <button
            type="button"
            className={tabClass(mode === 'url')}
            onClick={() => {
              setMode('url')
              setError('')
              setNotice('')
            }}
          >
            <Link2 size={15} />
            From a URL
          </button>

          <button
            type="button"
            className={tabClass(mode === 'manual')}
            onClick={switchToManual}
          >
            <FileEdit size={15} />
            Enter manually
          </button>
        </div>

        {mode === 'url' ? (
          <form
            onSubmit={handleExtract}
            className="overflow-y-auto px-4 py-4 sm:px-6 sm:py-5"
          >
            <label className="grid min-w-0 gap-2">
              <span className={labelClass}>JOB POSTING URL</span>
              <input
                type="url"
                value={url}
                onChange={event => setUrl(event.target.value)}
                placeholder="https://company.com/careers/job…"
                required
                className={fieldClass}
              />
            </label>

            <p className="mt-3 text-xs leading-relaxed text-[#87938d]">
              We'll try to extract the job details first. You can review and
              correct everything before saving.
            </p>

            {error && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#f1d5d0] bg-[#fff8f6] px-3 py-2.5 text-xs leading-relaxed text-[#a34e42]">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#edf0ed] pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                className={`${buttonClass} border border-[#e1e8e2] bg-white text-[#52635b] hover:border-[#b9d5c5] hover:text-[#236d56]`}
                onClick={onClose}
                disabled={extracting}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={extracting}
                className={`${buttonClass} border border-[#167a67] bg-[#167a67] text-white hover:bg-[#105f51]`}
              >
                {extracting ? 'Checking posting…' : 'Extract job details'}
                <ArrowRight size={15} />
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handleSave}
            className="overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 sm:pb-6"
          >
            {notice && (
              <div className="mb-3 flex items-start gap-2 rounded-xl border border-[#dcebe0] bg-[#f4faf5] px-3 py-2.5 text-xs leading-relaxed text-[#367458]">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            {error && (
              <div className="mb-3 flex items-start gap-2 rounded-xl border border-[#f1d5d0] bg-[#fff8f6] px-3 py-2.5 text-xs leading-relaxed text-[#a34e42]">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {fieldLabels.map(field => (
                <label
                  key={field.key}
                  className={`grid min-w-0 gap-2 ${
                    field.multiline ? 'sm:col-span-2' : ''
                  }`}
                >
                  <span className={labelClass}>
                    {field.label}
                    {['title', 'company'].includes(field.key) ? ' *' : ''}
                  </span>

                  {field.multiline ? (
                    <textarea
                      rows={field.key === 'description' ? 6 : 3}
                      value={String(fields[field.key] || '')}
                      onChange={event =>
                        update(field.key, event.target.value)
                      }
                      placeholder={field.placeholder || ''}
                      className={`${fieldClass} min-h-0 resize-y`}
                    />
                  ) : (
                    <input
                      value={String(fields[field.key] || '')}
                      onChange={event =>
                        update(field.key, event.target.value)
                      }
                      placeholder={field.placeholder || ''}
                      required={
                        field.key === 'title' || field.key === 'company'
                      }
                      className={fieldClass}
                    />
                  )}
                </label>
              ))}

              <label className="grid min-w-0 gap-2 sm:col-span-2">
                <span className={labelClass}>ORIGINAL JOB URL (OPTIONAL)</span>
                <input
                  type="url"
                  value={fields.original_url}
                  onChange={event => update('original_url', event.target.value)}
                  placeholder="https://…"
                  className={fieldClass}
                />
              </label>

              <label className="grid min-w-0 gap-2 sm:col-span-2">
                <span className={labelClass}>APPLICATION URL (OPTIONAL)</span>
                <input
                  type="url"
                  value={fields.application_url}
                  onChange={event =>
                    update('application_url', event.target.value)
                  }
                  placeholder="https://…"
                  className={fieldClass}
                />
              </label>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#87938d]">
              The saved snapshot stays available in Job Space even if the
              original posting is later removed. Jobs without a description
              are marked incomplete.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#edf0ed] pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                className={`${buttonClass} border border-[#e1e8e2] bg-white text-[#52635b] hover:border-[#b9d5c5] hover:text-[#236d56]`}
                onClick={() => {
                  setMode('url')
                  setError('')
                  setNotice('')
                }}
                disabled={saving}
              >
                Back
              </button>

              <button
                type="submit"
                disabled={saving}
                className={`${buttonClass} border border-[#167a67] bg-[#167a67] text-white hover:bg-[#105f51]`}
              >
                {saving ? 'Saving job…' : 'Save job'}
                <Save size={15} />
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}
