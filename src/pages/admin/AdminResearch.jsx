import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  createResearch,
  deleteResearch,
  getResearch,
  safeCleanupUrls,
  updateResearch,
} from '../../lib/api'
import { isValidUrl } from '../../lib/validation'
import FileUpload from '../../components/admin/FileUpload'
import ConfirmModal from '../../components/admin/ConfirmModal'
import toast from 'react-hot-toast'

const RESEARCH_TYPES = ['paper', 'publication', 'project', 'ongoing', 'draft']
const RESEARCH_STATUSES = ['draft', 'planned', 'ongoing', 'submitted', 'published']

const EMPTY_RESEARCH = {
  title: '',
  authors: '',
  abstract: '',
  venue: '',
  research_type: 'paper',
  status: 'draft',
  publication_date: '',
  paper_url: '',
  external_links: [],
  published: true,
  display_order: 0,
}

export default function AdminResearch() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_RESEARCH)
  const [newLink, setNewLink] = useState({ label: '', url: '' })
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setItems(await getResearch(false))
    } catch (err) {
      toast.error(err.message || 'Failed to load research')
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
    setForm({ ...EMPTY_RESEARCH, display_order: items.length })
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      title: item.title || '',
      authors: item.authors || '',
      abstract: item.abstract || '',
      venue: item.venue || '',
      research_type: item.research_type || 'paper',
      status: item.status || 'draft',
      publication_date: item.publication_date || '',
      paper_url: item.paper_url || '',
      external_links: Array.isArray(item.external_links) ? item.external_links : [],
      published: item.published !== false,
      display_order: item.display_order ?? 0,
    })
    setModalOpen(true)
  }

  const addExternalLink = () => {
    if (!newLink.url.trim() || !isValidUrl(newLink.url, false)) {
      toast.error('Enter a valid external URL')
      return
    }
    setForm((prev) => ({
      ...prev,
      external_links: [
        ...(prev.external_links || []),
        { label: newLink.label.trim() || 'External Link', url: newLink.url.trim() },
      ],
    }))
    setNewLink({ label: '', url: '' })
  }

  const removeExternalLink = (idx) => {
    setForm((prev) => ({
      ...prev,
      external_links: prev.external_links.filter((_, i) => i !== idx),
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast.error('Title is required')
      return
    }

    setSaving(true)
    const payload = {
      ...form,
      title: form.title.trim(),
      publication_date: form.publication_date || null,
    }

    try {
      if (editing) {
        await updateResearch(editing.id, payload)
        toast.success('Research updated')
      } else {
        await createResearch(payload)
        toast.success('Research added')
      }
      setModalOpen(false)
      await load()
    } catch (err) {
      toast.error(err.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteResearch(deleteTarget.id)
      toast.success('Research deleted')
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
          <h1>Research & Publications</h1>
          <p>Manage papers, publications, research projects, ongoing studies, and draft manuscripts.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          + Add Research Entry
        </button>
      </div>

      {loading ? (
        <div className="admin-panel">Loading research...</div>
      ) : items.length === 0 ? (
        <div className="admin-panel empty-state">
          <p>No research entries yet. Add real publications or ongoing studies when ready.</p>
          <button type="button" className="btn btn--primary" onClick={openCreate}>
            Add Research Entry
          </button>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Venue</th>
                <th>Status</th>
                <th>Visibility</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.title}</strong>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>{item.authors}</div>
                  </td>
                  <td>{item.venue || '—'}</td>
                  <td><span className="admin-badge">{item.status}</span></td>
                  <td>
                    <span className={`admin-badge ${item.published ? 'admin-badge--published' : 'admin-badge--draft'}`}>
                      {item.published ? 'Visible' : 'Hidden'}
                    </span>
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
            <h2 style={{ marginTop: 0 }}>{editing ? 'Edit Research Entry' : 'Add Research Entry'}</h2>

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

                <div className="admin-field admin-field--full">
                  <label className="admin-label">Authors</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="e.g. Deep Majumdar, Co-Author"
                    value={form.authors}
                    onChange={(e) => setForm({ ...form, authors: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Type</label>
                  <select
                    className="admin-select"
                    value={form.research_type}
                    onChange={(e) => setForm({ ...form, research_type: e.target.value })}
                  >
                    {RESEARCH_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-field">
                  <label className="admin-label">Status</label>
                  <select
                    className="admin-select"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    {RESEARCH_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-field">
                  <label className="admin-label">Publication Venue / Journal</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Publication Date</label>
                  <input
                    type="date"
                    className="admin-input"
                    value={form.publication_date}
                    onChange={(e) => setForm({ ...form, publication_date: e.target.value })}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <label className="admin-label">Abstract</label>
                  <textarea
                    className="admin-textarea"
                    rows={4}
                    value={form.abstract}
                    onChange={(e) => setForm({ ...form, abstract: e.target.value })}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <FileUpload
                    label="Paper PDF"
                    accept="pdf"
                    folder="research/papers"
                    value={form.paper_url}
                    onChange={(paper_url) => setForm({ ...form, paper_url })}
                    onRemovePrevious={(url) => safeCleanupUrls([url])}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <label className="admin-label">External Links (DOI, arXiv, GitHub, etc.)</label>
                  <div className="admin-inline-add" style={{ flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      className="admin-input admin-input--sm"
                      style={{ flex: '1 1 140px' }}
                      placeholder="Label (e.g. IEEE Xplore)"
                      value={newLink.label}
                      onChange={(e) => setNewLink({ ...newLink, label: e.target.value })}
                    />
                    <input
                      type="url"
                      className="admin-input admin-input--sm"
                      style={{ flex: '2 1 220px' }}
                      placeholder="https://..."
                      value={newLink.url}
                      onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                    />
                    <button type="button" className="btn btn--outline btn--sm" onClick={addExternalLink}>
                      + Add Link
                    </button>
                  </div>
                  {form.external_links?.length > 0 && (
                    <div className="admin-list-items">
                      {form.external_links.map((lnk, idx) => (
                        <div key={`${lnk.url}-${idx}`} className="admin-list-pill">
                          <span>
                            <strong>{lnk.label}:</strong> {lnk.url}
                          </span>
                          <button type="button" onClick={() => removeExternalLink(idx)}>
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="admin-checkbox-row">
                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  />
                  Show on public portfolio
                </label>
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="btn btn--outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Research'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Research Entry"
        message={`Delete "${deleteTarget?.title}"?`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
