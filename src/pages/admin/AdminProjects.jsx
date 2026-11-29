import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import {
  createProject,
  deleteProject,
  duplicateProject,
  getProjects,
  reorderItems,
  safeCleanupUrls,
  updateProject,
} from '../../lib/api'
import { isValidUrl, slugify } from '../../lib/validation'
import { getPlaceholderProjectImage, resolveAssetUrl } from '../../utils/assets'
import FileUpload from '../../components/admin/FileUpload'
import MultiImageUpload from '../../components/admin/MultiImageUpload'
import TagInput from '../../components/admin/TagInput'
import ConfirmModal from '../../components/admin/ConfirmModal'
import toast from 'react-hot-toast'

const CATEGORY_SUGGESTIONS = [
  'Web Development',
  'Java Full Stack',
  'Data Science',
  'Machine Learning',
  'AI',
  'Data Analytics',
  'Business Intelligence',
  'Computer Vision',
]

const EMPTY_PROJECT = {
  name: '',
  slug: '',
  short_description: '',
  detailed_description: '',
  problem_statement: '',
  solution: '',
  key_features: [],
  technologies: [],
  category: [],
  start_date: '',
  completion_date: '',
  year: new Date().getFullYear(),
  github_url: '',
  demo_url: '',
  report_url: '',
  thumbnail_url: '',
  screenshots: [],
  featured: false,
  published: true,
  display_order: 0,
}

export default function AdminProjects() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_PROJECT)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadProjects = async () => {
    setLoading(true)
    try {
      const data = await getProjects(false)
      setProjects(data)
    } catch (err) {
      toast.error(err.message || 'Failed to load projects')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [])

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreate()
      setSearchParams({})
    }
  }, [searchParams])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_PROJECT, display_order: projects.length })
    setModalOpen(true)
  }

  const openEdit = (project) => {
    setEditing(project)
    setForm({
      name: project.name || '',
      slug: project.slug || '',
      short_description: project.short_description || '',
      detailed_description: project.detailed_description || '',
      problem_statement: project.problem_statement || '',
      solution: project.solution || '',
      key_features: project.key_features || [],
      technologies: project.technologies || [],
      category: project.category || [],
      start_date: project.start_date || '',
      completion_date: project.completion_date || '',
      year: project.year || new Date().getFullYear(),
      github_url: project.github_url || '',
      demo_url: project.demo_url || '',
      report_url: project.report_url || '',
      thumbnail_url: project.thumbnail_url || '',
      screenshots: project.screenshots || [],
      featured: !!project.featured,
      published: project.published !== false,
      display_order: project.display_order ?? 0,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()

    if (!form.name.trim()) {
      toast.error('Project name is required')
      return
    }
    if (!isValidUrl(form.github_url) || !isValidUrl(form.demo_url)) {
      toast.error('Please enter valid GitHub / Demo URLs (starting with https:// or /)')
      return
    }

    setSaving(true)
    const payload = {
      ...form,
      name: form.name.trim(),
      slug: slugify(form.slug || form.name) || `project-${Date.now()}`,
      year: form.year ? Number(form.year) : new Date().getFullYear(),
      start_date: form.start_date || null,
      completion_date: form.completion_date || null,
    }

    try {
      if (editing) {
        await updateProject(editing.id, payload)
        toast.success('Project updated')
      } else {
        await createProject(payload)
        toast.success('Project created')
      }
      setModalOpen(false)
      await loadProjects()
    } catch (err) {
      toast.error(err.message || 'Failed to save project')
    } finally {
      setSaving(false)
    }
  }

  const handleDuplicate = async (project) => {
    try {
      await duplicateProject(project.id)
      toast.success('Project duplicated as draft')
      await loadProjects()
    } catch (err) {
      toast.error(err.message || 'Duplicate failed')
    }
  }

  const toggleField = async (project, field) => {
    try {
      await updateProject(project.id, { [field]: !project[field] })
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, [field]: !p[field] } : p))
      )
      toast.success('Updated')
    } catch (err) {
      toast.error(err.message || 'Update failed')
    }
  }

  const handleDragEnd = async (result) => {
    if (!result.destination || result.destination.index === result.source.index) return
    const items = Array.from(projects)
    const [moved] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, moved)
    setProjects(items)

    try {
      await reorderItems('projects', items.map((p) => p.id))
      toast.success('Display order updated')
    } catch (err) {
      toast.error(err.message || 'Reorder failed')
      loadProjects()
    }
  }

  const moveRow = async (idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= projects.length) return
    const items = Array.from(projects)
    const [moved] = items.splice(idx, 1)
    items.splice(target, 0, moved)
    setProjects(items)
    try {
      await reorderItems('projects', items.map((p) => p.id))
    } catch (err) {
      toast.error(err.message || 'Reorder failed')
      loadProjects()
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteProject(deleteTarget.id)
      toast.success('Project deleted')
      setDeleteTarget(null)
      await loadProjects()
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
          <h1>Projects</h1>
          <p>Add, edit, duplicate, publish, feature, and reorder projects.</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={openCreate}>
          + Add Project
        </button>
      </div>

      {loading ? (
        <div className="admin-panel">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="admin-panel empty-state">
          <p>No projects found in the database yet.</p>
          <button type="button" className="btn btn--primary" onClick={openCreate}>
            Create First Project
          </button>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="projects-list">
              {(provided) => (
                <table className="admin-table" ref={provided.innerRef} {...provided.droppableProps}>
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Project</th>
                      <th>Category</th>
                      <th>Year</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((p, idx) => (
                      <Draggable key={p.id} draggableId={String(p.id)} index={idx}>
                        {(drag) => (
                          <tr ref={drag.innerRef} {...drag.draggableProps}>
                            <td>
                              <div className="admin-row-actions">
                                <span {...drag.dragHandleProps} style={{ cursor: 'grab' }} title="Drag to reorder">
                                  ⋮⋮
                                </span>
                                <button
                                  type="button"
                                  className="admin-icon-btn"
                                  disabled={idx === 0}
                                  onClick={() => moveRow(idx, -1)}
                                  aria-label="Move up"
                                >
                                  ↑
                                </button>
                                <button
                                  type="button"
                                  className="admin-icon-btn"
                                  disabled={idx === projects.length - 1}
                                  onClick={() => moveRow(idx, 1)}
                                  aria-label="Move down"
                                >
                                  ↓
                                </button>
                              </div>
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <img
                                  className="admin-thumb"
                                  src={resolveAssetUrl(p.thumbnail_url || p.screenshots?.[0], getPlaceholderProjectImage())}
                                  alt={p.name}
                                  onError={(e) => {
                                    e.currentTarget.src = getPlaceholderProjectImage()
                                  }}
                                />
                                <div>
                                  <strong>{p.name}</strong>
                                  <div className="muted" style={{ fontSize: '0.78rem', maxWidth: '300px' }}>
                                    {p.short_description?.slice(0, 80)}
                                    {p.short_description?.length > 80 ? '...' : ''}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              {(p.category || []).map((c) => (
                                <span key={c} className="tag">
                                  {c}
                                </span>
                              ))}
                            </td>
                            <td>{p.year}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  className={`admin-badge ${p.published ? 'admin-badge--published' : 'admin-badge--draft'}`}
                                  style={{ cursor: 'pointer' }}
                                  onClick={() => toggleField(p, 'published')}
                                >
                                  {p.published ? 'Published' : 'Draft'}
                                </button>
                                <button
                                  type="button"
                                  className={`admin-badge ${p.featured ? 'admin-badge--featured' : ''}`}
                                  style={{ cursor: 'pointer' }}
                                  onClick={() => toggleField(p, 'featured')}
                                >
                                  {p.featured ? '★ Featured' : 'Standard'}
                                </button>
                              </div>
                            </td>
                            <td>
                              <div className="admin-row-actions">
                                <button type="button" className="btn btn--outline btn--sm" onClick={() => openEdit(p)}>
                                  Edit
                                </button>
                                <button type="button" className="btn btn--ghost btn--sm" onClick={() => handleDuplicate(p)}>
                                  Duplicate
                                </button>
                                <button type="button" className="btn btn--outline btn--sm" onClick={() => setDeleteTarget(p)}>
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </tbody>
                </table>
              )}
            </Droppable>
          </DragDropContext>
        </div>
      )}

      {modalOpen && (
        <div className="modal-overlay" role="presentation" onClick={() => setModalOpen(false)}>
          <div
            className="modal admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-editor-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="modal-close" onClick={() => setModalOpen(false)} aria-label="Close">
              ×
            </button>
            <h2 id="project-editor-title" style={{ marginTop: 0 }}>
              {editing ? `Edit Project: ${editing.name}` : 'New Project'}
            </h2>

            <form onSubmit={handleSave}>
              <div className="admin-form-grid">
                <div className="admin-field">
                  <label className="admin-label">Project Name *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.name}
                    onChange={(e) => {
                      const name = e.target.value
                      setForm((prev) => ({
                        ...prev,
                        name,
                        slug: editing ? prev.slug : slugify(name),
                      }))
                    }}
                    required
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">URL Slug</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Year</label>
                  <input
                    type="number"
                    className="admin-input"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Display Order</label>
                  <input
                    type="number"
                    className="admin-input"
                    value={form.display_order}
                    onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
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
                  <label className="admin-label">Completion Date</label>
                  <input
                    type="date"
                    className="admin-input"
                    value={form.completion_date}
                    onChange={(e) => setForm({ ...form, completion_date: e.target.value })}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <label className="admin-label">Short Description</label>
                  <textarea
                    className="admin-textarea"
                    rows={2}
                    value={form.short_description}
                    onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <label className="admin-label">Detailed Description</label>
                  <textarea
                    className="admin-textarea"
                    rows={3}
                    value={form.detailed_description}
                    onChange={(e) => setForm({ ...form, detailed_description: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Problem Statement</label>
                  <textarea
                    className="admin-textarea"
                    rows={3}
                    value={form.problem_statement}
                    onChange={(e) => setForm({ ...form, problem_statement: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Solution</label>
                  <textarea
                    className="admin-textarea"
                    rows={3}
                    value={form.solution}
                    onChange={(e) => setForm({ ...form, solution: e.target.value })}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <TagInput
                    label="Project Categories"
                    values={form.category}
                    onChange={(category) => setForm({ ...form, category })}
                    suggestions={CATEGORY_SUGGESTIONS}
                    placeholder="Add category..."
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <TagInput
                    label="Technologies Used"
                    values={form.technologies}
                    onChange={(technologies) => setForm({ ...form, technologies })}
                    placeholder="e.g. React.js, Spring Boot, PostgreSQL"
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <TagInput
                    label="Key Features"
                    values={form.key_features}
                    onChange={(key_features) => setForm({ ...form, key_features })}
                    multiline
                    placeholder="Add a key feature and click Add..."
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">GitHub Repository URL</label>
                  <input
                    type="url"
                    className="admin-input"
                    placeholder="https://github.com/..."
                    value={form.github_url}
                    onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <label className="admin-label">Live Demo URL</label>
                  <input
                    type="url"
                    className="admin-input"
                    placeholder="https://..."
                    value={form.demo_url}
                    onChange={(e) => setForm({ ...form, demo_url: e.target.value })}
                  />
                </div>

                <div className="admin-field">
                  <FileUpload
                    label="Project Thumbnail"
                    accept="image"
                    folder="projects/thumbnails"
                    value={form.thumbnail_url}
                    onChange={(thumbnail_url) => setForm({ ...form, thumbnail_url })}
                    onRemovePrevious={(url) => safeCleanupUrls([url])}
                  />
                </div>

                <div className="admin-field">
                  <FileUpload
                    label="Project Report PDF"
                    accept="pdf"
                    folder="projects/reports"
                    value={form.report_url}
                    onChange={(report_url) => setForm({ ...form, report_url })}
                    onRemovePrevious={(url) => safeCleanupUrls([url])}
                  />
                </div>

                <div className="admin-field admin-field--full">
                  <MultiImageUpload
                    label="Project Screenshots"
                    images={form.screenshots}
                    onChange={(screenshots) => setForm({ ...form, screenshots })}
                    folder="projects/screenshots"
                    onRemoveUrl={(url) => safeCleanupUrls([url])}
                  />
                </div>
              </div>

              <div className="admin-checkbox-row">
                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  Featured Project
                </label>
                <label className="admin-checkbox">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                  />
                  Published (visible on public portfolio)
                </label>
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="btn btn--outline" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Project"
        message={`Delete "${deleteTarget?.name}"? Associated storage files that are not used elsewhere will also be cleaned up.`}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
