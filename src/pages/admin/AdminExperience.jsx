import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  createExperience,
  deleteExperience,
  getExperience,
  reorderItems,
  safeCleanupUrls,
  updateExperience,
} from '../../lib/api'
import { formatDateRange } from '../../lib/validation'
import FileUpload from '../../components/admin/FileUpload'
import TagInput from '../../components/admin/TagInput'
import ConfirmModal from '../../components/admin/ConfirmModal'
import toast from 'react-hot-toast'

const EMPLOYMENT_TYPES = [
  { value: 'full-time', label: 'Full-time Employment' },
  { value: 'internship', label: 'Internship' },
  { value: 'freelance', label: 'Freelance Experience' },
  { value: 'job-simulation', label: 'Job Simulation' },
  { value: 'volunteer', label: 'Volunteer Experience' },
]

const EMPTY_EXP = {
  company: '',
  position: '',
  employment_type: 'internship',
  project: '',
  location: '',
  start_date: '',
  end_date: '',
  currently_working: false,
  year: '',
  description: '',
  responsibilities: [],
  technologies: [],
  company_logo_url: '',
  certificate_url: '',
  supporting_docs: [],
  published: true,
  display_order: 0,
}

export default function AdminExperience() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_EXP)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setItems(await getExperience(false))
    } catch (err) {
      toast.error(err.message || 'Failed to load experience')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreate()
      setSearchParams({})
    }
  }, [searchParams])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_EXP, display_order: items.length })
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      company: item.company || '',
      position: item.position || '',
      employment_type: item.employment_type || 'full-time',
      project: item.project || '',
      location: item.location || '',
      start_date: item.start_date || '',
      end_date: item.end_date || '',
      currently_working: !!item.currently_working,
      year: item.year || '',
      description: item.description || '',
      responsibilities: item.responsibilities || [],
      technologies: item.technologies || [],
      company_logo_url: item.company_logo_url || '',
      certificate_url: item.certificate_url || '',
      supporting_docs: item.supporting_docs || [],
      published: item.published !== false,
      display_order: item.display_order ?? 0,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.company.trim()) {
      toast.error('Company / organization name is required')
      return
    }
    if (!form.position.trim()) {
      toast.error('Position / role title is required')
      return
    }

    setSaving(true)
    const computedRange = formatDateRange(form.start_date, form.end_date, form.currently_working, form.year)
    const payload = {
      ...form,
      company: form.company.trim(),
      position: form.position.trim(),
      start_date: form.start_date || null,
      end_date: form.currently_working ? null : form.end_date || null,
      year: form.year.trim() || computedRange,
    }

    try {
      if (editing) {
        await updateExperience(editing.id, payload)
        toast.success('Experience updated')
      } else {
        await createExperience(payload)
        toast.success('Experience added')
      }
      setModalOpen(false)
      await load()
    } catch (err) {
      toast.error(err.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const move = async (idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= items.length) return
    const next = [...items]
    const [moved] = next.splice(idx, 1)
    next.splice(target, 0, moved)
    setItems(next)
    try {
      await reorderItems('experience', next.map((x) => x.id))
    } catch (err) {
      toast.error(err.message)
      load()
    }
  }

  const togglePublished = async (item) => {
    try {
      await updateExperience(item.id, { published: !item.published })
      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, published: !x.published } : x)))
    } catch (err) {
      toast.error(err.message)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteExperience(deleteTarget.id)
      toast.success('Experience removed')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Experience & Internships</h1>
          <p>Manage full-time roles, internships, freelance work, job simulations, and volunteering.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          + Add Experience
        </button>
      </div>

      {loading ? (
        <div className="admin-panel">Loading experience...</div>
      ) : items.length === 0 ? (
        <div className="admin-panel empty-state">
          <p>No experience entries yet.</p>
          <button type="button" className="btn btn--primary" onClick={openCreate}>
            Add First Entry
          </button>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Position & Company</th>
                <th>Type</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={item.id}>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" className="admin-icon-btn" disabled={idx === 0} onClick={() => move(idx, -1)}>
                        ↑
                      </button>
                      <button type="button" className="admin-icon-btn" disabled={idx === items.length - 1} onClick={() => move(idx, 1)}>
                        ↓
                      </button>
                    </div>
                  </td>
                  <td>
                    <strong>{item.position}</strong>
                    <div className="muted" style={{ fontSize: '0.82rem' }}>
                      {item.company} {item.location ? `· ${item.location}` : ''}
                    </div>
                  </td>
                  <td>
                    <span className="admin-badge">
                      {EMPLOYMENT_TYPES.find((t) => t.value === item.employment_type)?.label || item.employment_type}
                    </span>
                  </td>
                  <td>{formatDateRange(item.start_date, item.end_date, item.currently_working, item.year)}</td>
                  <td>
                    <button
                      type="button"
                      className={`admin-badge ${item.published ? 'admin-badge--published' : 'admin-badge--draft'}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => togglePublished(item)}
                    >
                      {item.published ? 'Published' : 'Hidden'}
                    </button>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => openEdit(item)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => setDeleteTarget(item)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" role="presentation" onClick={() => setModalOpen(false)}>
          <div className="modal admin-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
              ×
            </button>
            <h2 style={{ marginTop: 0 }}>{editing ? 'Edit Experience' : 'Add Experience'}</h2>

            <form onSubmit={handleSave}>
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-label">Company / Organization *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    required
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Position / Title *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.position}
                    onChange={(e) => setForm({ ...form, position: e.target.value })}
                    required
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Employment Type</label>
                  <select
                    className="admin-select"
                    value={form.employment_type}
                    onChange={(e) => setForm({ ...form, employment_type: e.target.value })}
                  >
                    {EMPLOYMENT_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-field">
                  <label className="admin-label">Location</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="e.g. Bengaluru / Remote"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Start Date</label>
                  <input
                    type="date"
                    className="admin-input"
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">End Date</label>
                  <input
                    type="date"
                    className="admin-input"
                    disabled={form.currently_working}
                    value={form.currently_working ? '' : form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Project / Focus (optional)</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="e.g. Smart Parking System"
                    value={form.project}
                    onChange={(e) => setForm({ ...form, project: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Display Period / Year Label</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Auto-formatted from dates or e.g. May 2025 – June 2025"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <label className="admin-checkbox">
                    <input
                      type="checkbox"
                      checked={form.currently_working}
                      onChange={(e) => setForm({ ...form, currently_working: e.target.checked })}
                    />
                    Currently working here
                  </label>
                </div>

                <div className="admin-field admin-field--full">
                  <label className="admin-label">Description</label>
                  <textarea
                    className="admin-textarea"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <TagInput
                    label="Responsibilities"
                    multiline
                    values={form.responsibilities}
                    onChange={(responsibilities) => setForm({ ...form, responsibilities })}
                    placeholder="Add a key responsibility..."
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <TagInput
                    label="Technologies Used"
                    values={form.technologies}
                    onChange={(technologies) => setForm({ ...form, technologies })}
                    placeholder="e.g. Python, OpenCV, React, Spring Boot"
                  />
                </div>

                <div className="admin-field">
                  <FileUpload
                    label="Company Logo"
                    accept="image"
                    folder="experience/logos"
                    value={form.company_logo_url}
                    onChange={(company_logo_url) => setForm({ ...form, company_logo_url })}
                    onRemovePrevious={(url) => safeCleanupUrls([url])}
                  />
                </div>

                <div className="admin-field">
                  <FileUpload
                    label="Certificate / Supporting Document"
                    accept="all"
                    folder="experience/docs"
                    value={form.certificate_url}
                    onChange={(certificate_url) => setForm({ ...form, certificate_url })}
                    onRemovePrevious={(url) => safeCleanupUrls([url])}
                  />
                </div>
              </div>

              <div className="admin-checkbox-row">
                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  />
                  Published on public portfolio
                </label>
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="btn btn--outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Experience'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Experience"
        message={`Delete "${deleteTarget?.position}" at "${deleteTarget?.company}"?`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
