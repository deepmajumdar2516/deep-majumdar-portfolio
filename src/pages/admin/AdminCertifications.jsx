import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  createCertification,
  deleteCertification,
  getCertifications,
  reorderItems,
  safeCleanupUrls,
  updateCertification,
} from '../../lib/api'
import { isValidUrl } from '../../lib/validation'
import FileUpload from '../../components/admin/FileUpload'
import ConfirmModal from '../../components/admin/ConfirmModal'
import toast from 'react-hot-toast'

const EMPTY_CERT = {
  title: '',
  provider: '',
  credential_id: '',
  credential_url: '',
  issue_date: '',
  expiry_date: '',
  year: String(new Date().getFullYear()),
  pdf_url: '',
  image_url: '',
  published: true,
  display_order: 0,
}

export default function AdminCertifications() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_CERT)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setItems(await getCertifications(false))
    } catch (err) {
      toast.error(err.message || 'Failed to load certifications')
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
    setForm({ ...EMPTY_CERT, display_order: items.length })
    setModalOpen(true)
  }

  const openEdit = (cert) => {
    setEditing(cert)
    setForm({
      title: cert.title || '',
      provider: cert.provider || '',
      credential_id: cert.credential_id || '',
      credential_url: cert.credential_url || '',
      issue_date: cert.issue_date || '',
      expiry_date: cert.expiry_date || '',
      year: cert.year || '',
      pdf_url: cert.pdf_url || '',
      image_url: cert.image_url || '',
      published: cert.published !== false,
      display_order: cert.display_order ?? 0,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast.error('Certification title is required')
      return
    }
    if (!isValidUrl(form.credential_url)) {
      toast.error('Invalid credential verification URL')
      return
    }

    setSaving(true)
    const payload = {
      ...form,
      title: form.title.trim(),
      issue_date: form.issue_date || null,
      expiry_date: form.expiry_date || null,
      year: form.year || (form.issue_date ? form.issue_date.slice(0, 4) : ''),
    }

    try {
      if (editing) {
        await updateCertification(editing.id, payload)
        toast.success('Certification updated')
      } else {
        await createCertification(payload)
        toast.success('Certification added')
      }
      setModalOpen(false)
      await load()
    } catch (err) {
      toast.error(err.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const togglePublished = async (cert) => {
    try {
      await updateCertification(cert.id, { published: !cert.published })
      setItems((prev) => prev.map((c) => (c.id === cert.id ? { ...c, published: !c.published } : c)))
      toast.success('Visibility updated')
    } catch (err) {
      toast.error(err.message)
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
      await reorderItems('certifications', next.map((c) => c.id))
    } catch (err) {
      toast.error(err.message)
      load()
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteCertification(deleteTarget.id)
      toast.success('Certification deleted')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      toast.error(err.message || 'Delete failed')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Certifications</h1>
          <p>Manage certificates, PDFs, badge images, and verification URLs.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          + Add Certification
        </button>
      </div>

      {loading ? (
        <div className="admin-panel">Loading certifications...</div>
      ) : items.length === 0 ? (
        <div className="admin-panel empty-state">
          <p>No certifications yet.</p>
          <button type="button" className="btn btn--primary" onClick={openCreate}>
            Add First Certification
          </button>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Certification</th>
                <th>Issuing Org</th>
                <th>Credential ID</th>
                <th>Year</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((cert, idx) => (
                <tr key={cert.id}>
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
                    <strong>{cert.title}</strong>
                  </td>
                  <td>{cert.provider}</td>
                  <td><code>{cert.credential_id || '—'}</code></td>
                  <td>{cert.year || cert.issue_date?.slice(0, 4) || '—'}</td>
                  <td>
                    <button
                      type="button"
                      className={`admin-badge ${cert.published ? 'admin-badge--published' : 'admin-badge--draft'}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => togglePublished(cert)}
                    >
                      {cert.published ? 'Published' : 'Hidden'}
                    </button>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => openEdit(cert)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => setDeleteTarget(cert)}>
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
            <h2 style={{ marginTop: 0 }}>{editing ? 'Edit Certification' : 'Add Certification'}</h2>

            <form onSubmit={handleSave}>
              <div className="admin-form-grid">
                <div className="admin-field admin-field--full">
                  <label className="admin-label">Certificate Title *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Issuing Organization</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="e.g. Google, AWS, TCS iON"
                    value={form.provider}
                    onChange={(e) => setForm({ ...form, provider: e.target.value })}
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

                <div className="admin-field">
                  <label className="admin-label">Credential ID</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.credential_id}
                    onChange={(e) => setForm({ ...form, credential_id: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Credential Verification URL</label>
                  <input
                    type="url"
                    className="admin-input"
                    placeholder="https://coursera.org/verify/..."
                    value={form.credential_url}
                    onChange={(e) => setForm({ ...form, credential_url: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Issue Date</label>
                  <input
                    type="date"
                    className="admin-input"
                    value={form.issue_date}
                    onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Expiry Date (optional)</label>
                  <input
                    type="date"
                    className="admin-input"
                    value={form.expiry_date}
                    onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <FileUpload
                    label="Certificate PDF"
                    accept="pdf"
                    folder="certifications/pdfs"
                    value={form.pdf_url}
                    onChange={(pdf_url) => setForm({ ...form, pdf_url })}
                    onRemovePrevious={(url) => safeCleanupUrls([url])}
                  />
                </div>

                <div className="admin-field">
                  <FileUpload
                    label="Certificate Image / Badge"
                    accept="image"
                    folder="certifications/images"
                    value={form.image_url}
                    onChange={(image_url) => setForm({ ...form, image_url })}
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
                  {saving ? 'Saving...' : 'Save Certification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Certification"
        message={`Delete "${deleteTarget?.title}"?`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
