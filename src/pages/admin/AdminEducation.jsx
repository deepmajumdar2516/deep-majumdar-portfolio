import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  createEducation,
  deleteEducation,
  getEducation,
  reorderItems,
  safeCleanupUrls,
  updateEducation,
} from '../../lib/api'
import { formatDateRange } from '../../lib/validation'
import FileUpload from '../../components/admin/FileUpload'
import ConfirmModal from '../../components/admin/ConfirmModal'
import toast from 'react-hot-toast'

const EDU_TYPES = [
  { value: 'university', label: 'University Education' },
  { value: 'college', label: 'College / Pre-University' },
  { value: 'school', label: 'School Education' },
  { value: 'course', label: 'Additional Course' },
]

const EMPTY_EDU = {
  institution: '',
  degree: '',
  specialization: '',
  education_type: 'university',
  location: '',
  start_date: '',
  end_date: '',
  period: '',
  score: '',
  description: '',
  supporting_docs: [],
  published: true,
  display_order: 0,
}

export default function AdminEducation() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_EDU)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setItems(await getEducation(false))
    } catch (err) {
      toast.error(err.message || 'Failed to load education')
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
    setForm({ ...EMPTY_EDU, display_order: items.length })
    setModalOpen(true)
  }

  const openEdit = (edu) => {
    setEditing(edu)
    setForm({
      institution: edu.institution || '',
      degree: edu.degree || '',
      specialization: edu.specialization || '',
      education_type: edu.education_type || 'university',
      location: edu.location || '',
      start_date: edu.start_date || '',
      end_date: edu.end_date || '',
      period: edu.period || '',
      score: edu.score || '',
      description: edu.description || '',
      supporting_docs: edu.supporting_docs || [],
      published: edu.published !== false,
      display_order: edu.display_order ?? 0,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.institution.trim()) {
      toast.error('Institution name is required')
      return
    }
    if (!form.degree.trim()) {
      toast.error('Degree / course title is required')
      return
    }

    setSaving(true)
    const period = form.period.trim() || formatDateRange(form.start_date, form.end_date, false, '')
    const payload = {
      ...form,
      institution: form.institution.trim(),
      degree: form.degree.trim(),
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      period,
    }

    try {
      if (editing) {
        await updateEducation(editing.id, payload)
        toast.success('Education updated')
      } else {
        await createEducation(payload)
        toast.success('Education added')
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
      await reorderItems('education', next.map((x) => x.id))
    } catch (err) {
      toast.error(err.message)
      load()
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteEducation(deleteTarget.id)
      toast.success('Education entry deleted')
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
          <h1>Education</h1>
          <p>Manage university, college, school education, and additional courses.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          + Add Education
        </button>
      </div>

      {loading ? (
        <div className="admin-panel">Loading education...</div>
      ) : items.length === 0 ? (
        <div className="admin-panel empty-state">
          <p>No education records yet.</p>
          <button type="button" className="btn btn--primary" onClick={openCreate}>
            Add Education
          </button>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Degree & Specialization</th>
                <th>Institution</th>
                <th>Period</th>
                <th>Score</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((edu, idx) => (
                <tr key={edu.id}>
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
                    <strong>{edu.degree}</strong>
                    {edu.specialization && (
                      <div className="muted" style={{ fontSize: '0.8rem' }}>
                        {edu.specialization}
                      </div>
                    )}
                  </td>
                  <td>
                    {edu.institution}
                    {edu.location && (
                      <div className="muted" style={{ fontSize: '0.78rem' }}>
                        {edu.location}
                      </div>
                    )}
                  </td>
                  <td>{edu.period || formatDateRange(edu.start_date, edu.end_date)}</td>
                  <td>{edu.score || '—'}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => openEdit(edu)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => setDeleteTarget(edu)}>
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
            <h2 style={{ marginTop: 0 }}>{editing ? 'Edit Education' : 'Add Education'}</h2>

            <form onSubmit={handleSave}>
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-label">Institution *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.institution}
                    onChange={(e) => setForm({ ...form, institution: e.target.value })}
                    required
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Education Type</label>
                  <select
                    className="admin-select"
                    value={form.education_type}
                    onChange={(e) => setForm({ ...form, education_type: e.target.value })}
                  >
                    {EDU_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-field">
                  <label className="admin-label">Degree / Program *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.degree}
                    onChange={(e) => setForm({ ...form, degree: e.target.value })}
                    required
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Specialization</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="e.g. Data Science"
                    value={form.specialization}
                    onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Location</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">CGPA / Percentage</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="e.g. CGPA: 8.07 / 10"
                    value={form.score}
                    onChange={(e) => setForm({ ...form, score: e.target.value })}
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
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <label className="admin-label">Display Period (optional override)</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="e.g. 2022 – 2026"
                    value={form.period}
                    onChange={(e) => setForm({ ...form, period: e.target.value })}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <label className="admin-label">Description / Highlights</label>
                  <textarea
                    className="admin-textarea"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <FileUpload
                    label="Supporting Document (Transcript / Certificate)"
                    accept="all"
                    folder="education/docs"
                    value={form.supporting_docs?.[0] || ''}
                    onChange={(url) => setForm({ ...form, supporting_docs: url ? [url] : [] })}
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
                  {saving ? 'Saving...' : 'Save Education'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Education"
        message={`Delete "${deleteTarget?.degree}" from "${deleteTarget?.institution}"?`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
