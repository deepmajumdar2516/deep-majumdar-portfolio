import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  createAchievement,
  deleteAchievement,
  getAchievements,
  reorderItems,
  safeCleanupUrls,
  updateAchievement,
} from '../../lib/api'
import { isValidUrl } from '../../lib/validation'
import FileUpload from '../../components/admin/FileUpload'
import ConfirmModal from '../../components/admin/ConfirmModal'
import toast from 'react-hot-toast'

const ACH_TYPES = [
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'competition', label: 'Competition' },
  { value: 'award', label: 'Award' },
  { value: 'ranking', label: 'Ranking' },
  { value: 'recognition', label: 'Recognition' },
  { value: 'other', label: 'Other' },
]

const EMPTY_ACH = {
  title: '',
  achievement_type: 'hackathon',
  organization: '',
  date: '',
  year: String(new Date().getFullYear()),
  description: '',
  image_url: '',
  link: '',
  supporting_docs: [],
  published: true,
  display_order: 0,
}

export default function AdminAchievements() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_ACH)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setItems(await getAchievements(false))
    } catch (err) {
      toast.error(err.message || 'Failed to load achievements')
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
    setForm({ ...EMPTY_ACH, display_order: items.length })
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      title: item.title || '',
      achievement_type: item.achievement_type || 'award',
      organization: item.organization || '',
      date: item.date || '',
      year: item.year || '',
      description: item.description || '',
      image_url: item.image_url || '',
      link: item.link || '',
      supporting_docs: item.supporting_docs || [],
      published: item.published !== false,
      display_order: item.display_order ?? 0,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast.error('Achievement title is required')
      return
    }
    if (!isValidUrl(form.link)) {
      toast.error('Please enter a valid URL')
      return
    }

    setSaving(true)
    const payload = {
      ...form,
      title: form.title.trim(),
      date: form.date || null,
      year: form.year || (form.date ? form.date.slice(0, 4) : ''),
    }

    try {
      if (editing) {
        await updateAchievement(editing.id, payload)
        toast.success('Achievement updated')
      } else {
        await createAchievement(payload)
        toast.success('Achievement added')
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
      await reorderItems('achievements', next.map((x) => x.id))
    } catch (err) {
      toast.error(err.message)
      load()
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteAchievement(deleteTarget.id)
      toast.success('Achievement deleted')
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
          <h1>Achievements</h1>
          <p>Manage hackathons, competitions, awards, rankings, and recognitions.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          + Add Achievement
        </button>
      </div>

      {loading ? (
        <div className="admin-panel">Loading achievements...</div>
      ) : items.length === 0 ? (
        <div className="admin-panel empty-state">
          <p>No achievements yet.</p>
          <button type="button" className="btn btn--primary" onClick={openCreate}>
            Add Achievement
          </button>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Title</th>
                <th>Type</th>
                <th>Organization</th>
                <th>Year</th>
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
                  <td><strong>{item.title}</strong></td>
                  <td><span className="admin-badge">{item.achievement_type}</span></td>
                  <td>{item.organization}</td>
                  <td>{item.year || item.date?.slice(0, 4)}</td>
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
            <h2 style={{ marginTop: 0 }}>{editing ? 'Edit Achievement' : 'Add Achievement'}</h2>

            <form onSubmit={handleSave}>
              <div className="admin-form-grid">
                <div className="admin-field admin-field--full">
                  <label className="admin-label">Title *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Category / Type</label>
                  <select
                    className="admin-select"
                    value={form.achievement_type}
                    onChange={(e) => setForm({ ...form, achievement_type: e.target.value })}
                  >
                    {ACH_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-field">
                  <label className="admin-label">Organization</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Date</label>
                  <input
                    type="date"
                    className="admin-input"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Display Year</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                  />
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
                  <label className="admin-label">Supporting Link (URL)</label>
                  <input
                    type="url"
                    className="admin-input"
                    placeholder="https://..."
                    value={form.link}
                    onChange={(e) => setForm({ ...form, link: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <FileUpload
                    label="Achievement Image / Photo"
                    accept="image"
                    folder="achievements/images"
                    value={form.image_url}
                    onChange={(image_url) => setForm({ ...form, image_url })}
                    onRemovePrevious={(url) => safeCleanupUrls([url])}
                  />
                </div>

                <div className="admin-field">
                  <FileUpload
                    label="Supporting Document (PDF)"
                    accept="pdf"
                    folder="achievements/docs"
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
                  {saving ? 'Saving...' : 'Save Achievement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Achievement"
        message={`Delete "${deleteTarget?.title}"?`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
