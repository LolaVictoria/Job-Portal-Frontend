import { useState, type FormEvent } from 'react'
import { X, Link2, FileEdit, ArrowRight, Save, AlertCircle, CheckCircle2 } from 'lucide-react'
import { extractJobFromUrl, saveJob } from '../lib/api'
import type { Job, SavedJobFields } from '../types'

type Mode = 'url' | 'manual'
type Props = { onClose: () => void; onSaved: (job: Job & { id: number }) => void }

const emptyFields: SavedJobFields = {
  title: '', company: '', location: '', description: '', responsibilities: '',
  qualifications: '', skills: '', experience_requirements: '', education_requirements: '',
  employment_type: '', work_arrangement: '', salary: '', original_url: '',
  application_url: '', url: '', source: 'manual', missing_fields: [],
}

const fieldLabels: Array<{ key: keyof SavedJobFields; label: string; multiline?: boolean; placeholder?: string }> = [
  { key: 'title', label: 'Job title', placeholder: 'e.g. Backend Engineer' },
  { key: 'company', label: 'Company', placeholder: 'Company name' },
  { key: 'location', label: 'Location', placeholder: 'City, country or remote' },
  { key: 'description', label: 'Full job description', multiline: true, placeholder: 'Paste the complete job description here…' },
  { key: 'responsibilities', label: 'Responsibilities', multiline: true },
  { key: 'qualifications', label: 'Qualifications', multiline: true },
  { key: 'skills', label: 'Skills and tools', multiline: true },
  { key: 'experience_requirements', label: 'Experience requirements', multiline: true },
  { key: 'education_requirements', label: 'Education requirements', multiline: true },
  { key: 'employment_type', label: 'Employment type', placeholder: 'Full-time, contract…' },
  { key: 'work_arrangement', label: 'Work arrangement', placeholder: 'Remote, hybrid or onsite' },
  { key: 'salary', label: 'Salary', placeholder: 'If listed' },
]

export default function AddSavedJobModal({ onClose, onSaved }: Props) {
  const [mode, setMode] = useState<Mode>('url')
  const [url, setUrl] = useState('')
  const [fields, setFields] = useState<SavedJobFields>(emptyFields)
  const [extracting, setExtracting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  function update<K extends keyof SavedJobFields>(key: K, value: SavedJobFields[K]) {
    setFields(previous => ({ ...previous, [key]: value }))
  }

  async function handleExtract(event: FormEvent) {
    event.preventDefault()
    if (!url.trim()) { setError('Paste the job posting URL first.'); return }
    setExtracting(true); setError(''); setNotice('')
    try {
      const result = await extractJobFromUrl(url.trim())
      const extracted = { ...emptyFields, ...result.job, url: url.trim(), original_url: result.job.original_url || url.trim(), application_url: result.job.application_url || result.job.final_url || url.trim(), missing_fields: result.missing_fields || [] }
      setFields(extracted)
      setNotice(result.extraction_succeeded ? 'We found the job details. Review them before saving.' : 'Some important details could not be extracted. Complete them manually before saving.')
      setMode('manual')
    } catch (err) {
      setFields(previous => ({ ...previous, url: url.trim(), original_url: url.trim(), application_url: url.trim() }))
      setMode('manual')
      setError(err instanceof Error ? err.message : 'We could not extract this job posting. Enter the details manually.')
      setNotice('Nothing has been saved yet. Complete the job details below and save when ready.')
    } finally { setExtracting(false) }
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault()
    if (!fields.title.trim() || !fields.company.trim()) {
      setError('Job title and company are required.')
      return
    }
    setSaving(true); setError('')
    if (!fields.description.trim()) {
      setNotice('This job will be saved as an incomplete snapshot because no full description was provided.')
    }
    try {
      const payload = { ...fields, title: fields.title.trim(), company: fields.company.trim(), url: fields.original_url || fields.url, source: fields.source || 'manual' }
      const saved = await saveJob(payload)
      onSaved(saved)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this job.')
    } finally { setSaving(false) }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <section className="saved-job-modal" role="dialog" aria-modal="true" aria-labelledby="add-job-title">
        <header className="modal-header">
          <div><span className="section-kicker">YOUR SHORTLIST</span><h2 id="add-job-title">Add a saved job</h2><p>Save a job posting and keep a copy of its details in your workspace.</p></div>
          <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18}/></button>
        </header>
        <div className="modal-tabs">
          <button className={mode === 'url' ? 'modal-tab active' : 'modal-tab'} onClick={() => { setMode('url'); setError(''); setNotice('') }}><Link2 size={15}/> From a URL</button>
          <button className={mode === 'manual' ? 'modal-tab active' : 'modal-tab'} onClick={() => { setMode('manual'); setError(''); setNotice('') }}><FileEdit size={15}/> Enter manually</button>
        </div>
        {mode === 'url' ? <form onSubmit={handleExtract} className="modal-body">
          <label className="modal-field"><span>JOB POSTING URL</span><input type="url" value={url} onChange={event => setUrl(event.target.value)} placeholder="https://company.com/careers/job…" required /></label>
          <p className="modal-hint">We'll try to extract the job details first. You can review and correct everything before saving.</p>
          {error && <div className="modal-error"><AlertCircle size={15}/>{error}</div>}
          <div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={extracting}>{extracting ? 'Checking posting…' : 'Extract job details'} <ArrowRight size={15}/></button></div>
        </form> : <form onSubmit={handleSave} className="modal-body">
          {notice && <div className="modal-notice"><CheckCircle2 size={15}/>{notice}</div>}
          {error && <div className="modal-error"><AlertCircle size={15}/>{error}</div>}
          <div className="form-grid">
            {fieldLabels.map(field => <label key={field.key} className={`modal-field ${field.multiline ? 'wide' : ''}`}><span>{field.label}{['title', 'company'].includes(field.key) ? ' *' : ''}</span>
              {field.multiline ? <textarea rows={field.key === 'description' ? 6 : 3} value={String(fields[field.key] || '')} onChange={event => update(field.key, event.target.value)} placeholder={field.placeholder || ''}/> : <input value={String(fields[field.key] || '')} onChange={event => update(field.key, event.target.value)} placeholder={field.placeholder || ''} required={field.key === 'title' || field.key === 'company'}/>}
            </label>)}
            <label className="modal-field wide"><span>ORIGINAL JOB URL (OPTIONAL)</span><input type="url" value={fields.original_url} onChange={event => update('original_url', event.target.value)} placeholder="https://…" /></label>
            <label className="modal-field wide"><span>APPLICATION URL (OPTIONAL)</span><input type="url" value={fields.application_url} onChange={event => update('application_url', event.target.value)} placeholder="https://…" /></label>
          </div>
          <p className="modal-hint">The saved snapshot stays available in Job Space even if the original posting is later removed. Jobs without a description are marked incomplete.</p>
          <div className="modal-footer"><button type="button" className="secondary-button" onClick={() => { setMode('url'); setError(''); setNotice('') }}>Back</button><button type="submit" className="primary-button" disabled={saving}>{saving ? 'Saving job…' : 'Save job'} <Save size={15}/></button></div>
        </form>}
      </section>
    </div>
  )
}
