import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  createBlogPost,
  deleteBlogPost,
  getBlogPosts,
  safeCleanupUrls,
  updateBlogPost,
} from '../../lib/api'
import { calculateReadTime, slugify } from '../../lib/validation'
import FileUpload from '../../components/admin/FileUpload'
import TagInput from '../../components/admin/TagInput'
import ConfirmModal from '../../components/admin/ConfirmModal'
import toast from 'react-hot-toast'

const EMPTY_POST = {
  title: '',
  slug: '',
  category: '',
  tags: [],
  excerpt: '',
  content: '',
  cover_image_url: '',
  read_time: '',
  status: 'draft',
  scheduled_at: '',
}

export default function AdminBlog() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_POST)
  const [previewMode, setPreviewMode] = useState('split') // 'write' | 'preview' | 'split'
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setPosts(await getBlogPosts(false))
    } catch (err) {
      toast.error(err.message || 'Failed to load blog posts')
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
    setForm(EMPTY_POST)
    setModalOpen(true)
  }

  const openEdit = (post) => {
    setEditing(post)
    setForm({
      title: post.title || '',
      slug: post.slug || '',
      category: post.category || '',
      tags: post.tags || [],
      excerpt: post.excerpt || '',
      content: post.content || '',
      cover_image_url: post.cover_image_url || '',
      read_time: post.read_time || '',
      status: post.status || 'draft',
      scheduled_at: post.scheduled_at ? post.scheduled_at.slice(0, 16) : '',
    })
    setModalOpen(true)
  }

  const handleSave = async (e, overrideStatus = null) => {
    if (e) e.preventDefault()

    const status = overrideStatus || form.status
    if (!form.title.trim()) {
      toast.error('Article title is required')
      return
    }
    if (!form.content.trim()) {
      toast.error('Article content is required')
      return
    }
    if (status === 'scheduled' && !form.scheduled_at) {
      toast.error('Please pick a scheduled publication date and time')
      return
    }

    setSaving(true)
    const payload = {
      ...form,
      title: form.title.trim(),
      slug: slugify(form.slug || form.title) || `post-${Date.now()}`,
      read_time: form.read_time.trim() || calculateReadTime(form.content),
      status,
      scheduled_at: status === 'scheduled' && form.scheduled_at ? new Date(form.scheduled_at).toISOString() : null,
      published_at: status === 'published' ? editing?.published_at || new Date().toISOString() : editing?.published_at || null,
    }

    try {
      if (editing) {
        await updateBlogPost(editing.id, payload)
        toast.success(`Article saved (${status})`)
      } else {
        await createBlogPost(payload)
        toast.success(`Article created (${status})`)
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
      await deleteBlogPost(deleteTarget.id)
      toast.success('Article deleted')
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
          <h1>Blog Articles</h1>
          <p>Write Markdown articles with live preview, cover images, tags, drafts, and scheduled publishing.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          + Write New Article
        </button>
      </div>

      {loading ? (
        <div className="admin-panel">Loading blog posts...</div>
      ) : posts.length === 0 ? (
        <div className="admin-panel empty-state">
          <p>No articles yet. Create your first real engineering blog post.</p>
          <button type="button" className="btn btn--primary" onClick={openCreate}>
            Write Article
          </button>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Read Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td>
                    <strong>{post.title}</strong>
                    <div className="muted" style={{ fontSize: '0.78rem' }}>
                      /blog/{post.slug}
                    </div>
                  </td>
                  <td>{post.category || '—'}</td>
                  <td>
                    <span
                      className={`admin-badge ${
                        post.status === 'published' ? 'admin-badge--published' : 'admin-badge--draft'
                      }`}
                    >
                      {post.status}
                    </span>
                    {post.status === 'scheduled' && post.scheduled_at && (
                      <div className="muted" style={{ fontSize: '0.74rem' }}>
                        {new Date(post.scheduled_at).toLocaleString()}
                      </div>
                    )}
                  </td>
                  <td>{post.read_time || calculateReadTime(post.content)}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => openEdit(post)}>
                        Edit
                      </button>
                      {post.status === 'published' && (
                        <Link to={`/blog/${post.slug}`} target="_blank" className="btn btn--ghost btn--sm">
                          Read ↗
                        </Link>
                      )}
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => setDeleteTarget(post)}>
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
          <div
            className="modal admin-modal"
            style={{ maxWidth: '960px' }}
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
              ×
            </button>
            <h2 style={{ marginTop: 0 }}>{editing ? 'Edit Article' : 'Write Article'}</h2>

            <form onSubmit={(e) => handleSave(e)}>
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-label">Title *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value
                      setForm((prev) => ({
                        ...prev,
                        title,
                        slug: editing ? prev.slug : slugify(title),
                      }))
                    }}
                    required
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Slug</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Category</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="e.g. Engineering, Machine Learning"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Publication Status</label>
                  <select
                    className="admin-select"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>

                {form.status === 'scheduled' && (
                  <div className="admin-field">
                    <label className="admin-label">Schedule Date & Time</label>
                    <input
                      type="datetime-local"
                      className="admin-input"
                      value={form.scheduled_at}
                      onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
                      required
                    />
                  </div>
                )}

                <div className="admin-field">
                  <label className="admin-label">Read Time (optional)</label>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder={`Auto: ${calculateReadTime(form.content)}`}
                    value={form.read_time}
                    onChange={(e) => setForm({ ...form, read_time: e.target.value })}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <label className="admin-label">Excerpt / Summary</label>
                  <textarea
                    className="admin-textarea"
                    rows={2}
                    value={form.excerpt}
                    onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <TagInput
                    label="Tags"
                    values={form.tags}
                    onChange={(tags) => setForm({ ...form, tags })}
                    placeholder="e.g. Java, Spring Boot, AI"
                  />
                </div>

                <div className="admin-field">
                  <FileUpload
                    label="Cover Image"
                    accept="image"
                    folder="blog/covers"
                    value={form.cover_image_url}
                    onChange={(cover_image_url) => setForm({ ...form, cover_image_url })}
                    onRemovePrevious={(url) => safeCleanupUrls([url])}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <label className="admin-label" style={{ margin: 0 }}>
                      Markdown Content *
                    </label>
                    <div className="admin-row-actions">
                      {['write', 'split', 'preview'].map((m) => (
                        <button
                          key={m}
                          type="button"
                          className={`admin-tab ${previewMode === m ? 'active' : ''}`}
                          style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                          onClick={() => setPreviewMode(m)}
                        >
                          {m.charAt(0).toUpperCase() + m.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={previewMode === 'split' ? 'admin-editor-split' : ''}>
                    {previewMode !== 'preview' && (
                      <textarea
                        className="admin-textarea"
                        rows={14}
                        style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}
                        placeholder="# Heading&#10;&#10;Write your article in Markdown..."
                        value={form.content}
                        onChange={(e) => setForm({ ...form, content: e.target.value })}
                        required
                      />
                    )}
                    {previewMode !== 'write' && (
                      <div className="admin-markdown-preview">
                        {form.content ? (
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{form.content}</ReactMarkdown>
                        ) : (
                          <p className="muted">Live Markdown preview will appear here...</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="btn btn--outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn--ghost"
                  disabled={saving}
                  onClick={() => handleSave(null, 'draft')}
                >
                  Save Draft
                </button>
                <button type="submit" className="btn btn--primary" disabled={saving}>
                  {saving ? 'Saving...' : form.status === 'scheduled' ? 'Schedule Article' : 'Publish / Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Article"
        message={`Delete "${deleteTarget?.title}"?`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
