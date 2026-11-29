import { useEffect, useState } from 'react'
import {
  createSkill,
  createSkillCategory,
  deleteSkill,
  deleteSkillCategory,
  getSkillsGrouped,
  reorderItems,
  updateSkill,
  updateSkillCategory,
} from '../../lib/api'
import ConfirmModal from '../../components/admin/ConfirmModal'
import toast from 'react-hot-toast'

export default function AdminSkills() {
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [renamingId, setRenamingId] = useState(null)
  const [renameText, setRenameText] = useState('')
  const [newSkills, setNewSkills] = useState({})
  const [editingSkill, setEditingSkill] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setGroups(await getSkillsGrouped())
    } catch (err) {
      toast.error(err.message || 'Failed to load skills')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleAddCategory = async (e) => {
    e.preventDefault()
    const name = newCategoryName.trim()
    if (!name) return
    try {
      await createSkillCategory({ name, display_order: groups.length })
      setNewCategoryName('')
      toast.success('Category added')
      await load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleRenameCategory = async (id) => {
    const name = renameText.trim()
    if (!name) return
    try {
      await updateSkillCategory(id, { name })
      setRenamingId(null)
      toast.success('Category renamed')
      await load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const moveCategory = async (idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= groups.length) return
    const next = [...groups]
    const [moved] = next.splice(idx, 1)
    next.splice(target, 0, moved)
    setGroups(next)
    try {
      await reorderItems('skill_categories', next.map((g) => g.id))
      toast.success('Category order updated')
    } catch (err) {
      toast.error(err.message)
      load()
    }
  }

  const handleAddSkill = async (e, category) => {
    e.preventDefault()
    const entry = newSkills[category.id] || { name: '', proficiency: 0 }
    if (!entry.name?.trim()) return
    try {
      await createSkill({
        category_id: category.id,
        name: entry.name.trim(),
        proficiency: Number(entry.proficiency) || 0,
        display_order: category.items.length,
      })
      setNewSkills((prev) => ({ ...prev, [category.id]: { name: '', proficiency: 0 } }))
      toast.success('Skill added')
      await load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleUpdateSkill = async (e) => {
    e.preventDefault()
    if (!editingSkill?.name?.trim()) return
    try {
      await updateSkill(editingSkill.id, {
        name: editingSkill.name.trim(),
        proficiency: Number(editingSkill.proficiency) || 0,
      })
      setEditingSkill(null)
      toast.success('Skill updated')
      await load()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const moveSkill = async (category, idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= category.items.length) return
    const nextItems = [...category.items]
    const [moved] = nextItems.splice(idx, 1)
    nextItems.splice(target, 0, moved)

    setGroups((prev) =>
      prev.map((g) => (g.id === category.id ? { ...g, items: nextItems } : g))
    )
    try {
      await reorderItems('skills', nextItems.map((s) => s.id))
    } catch (err) {
      toast.error(err.message)
      load()
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      if (deleteTarget.type === 'category') {
        await deleteSkillCategory(deleteTarget.item.id)
        toast.success('Category deleted')
      } else {
        await deleteSkill(deleteTarget.item.id)
        toast.success('Skill deleted')
      }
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
          <h1>Skills & Categories</h1>
          <p>Create, rename, reorder categories and skills, with optional proficiency levels.</p>
        </div>
      </div>

      <form className="admin-panel" onSubmit={handleAddCategory}>
        <h3 style={{ marginBottom: '0.75rem' }}>Create New Skill Category</h3>
        <div className="admin-inline-add" style={{ maxWidth: '520px' }}>
          <input
            type="text"
            className="admin-input"
            placeholder="e.g. Cloud & DevOps, AI & Machine Learning..."
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
          />
          <button type="submit" className="btn btn--primary">
            + Create Category
          </button>
        </div>
      </form>

      {loading ? (
        <div className="admin-panel">Loading skills...</div>
      ) : groups.length === 0 ? (
        <div className="admin-panel empty-state">No skill categories yet.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {groups.map((cat, gIdx) => (
            <div key={cat.id} className="admin-panel" style={{ marginBottom: 0 }}>
              <div className="admin-page-header" style={{ marginBottom: '1rem' }}>
                {renamingId === cat.id ? (
                  <div className="admin-inline-add" style={{ maxWidth: '400px' }}>
                    <input
                      type="text"
                      className="admin-input admin-input--sm"
                      value={renameText}
                      onChange={(e) => setRenameText(e.target.value)}
                    />
                    <button type="button" className="btn btn--primary btn--sm" onClick={() => handleRenameCategory(cat.id)}>
                      Save
                    </button>
                    <button type="button" className="btn btn--outline btn--sm" onClick={() => setRenamingId(null)}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <h2 style={{ margin: 0 }}>{cat.name}</h2>
                )}

                <div className="admin-row-actions">
                  <button type="button" className="admin-icon-btn" disabled={gIdx === 0} onClick={() => moveCategory(gIdx, -1)}>
                    ↑
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    disabled={gIdx === groups.length - 1}
                    onClick={() => moveCategory(gIdx, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => {
                      setRenamingId(cat.id)
                      setRenameText(cat.name)
                    }}
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => setDeleteTarget({ type: 'category', item: cat })}
                  >
                    Delete Category
                  </button>
                </div>
              </div>

              <div className="admin-list-items" style={{ marginBottom: '1rem' }}>
                {cat.items.length === 0 ? (
                  <p className="muted">No skills in this category yet.</p>
                ) : (
                  cat.items.map((skill, sIdx) => (
                    <div key={skill.id} className="admin-list-pill" style={{ alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                        <strong>{skill.name}</strong>
                        {skill.proficiency > 0 && (
                          <span className="admin-badge admin-badge--featured">
                            {skill.proficiency}%
                          </span>
                        )}
                      </div>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-icon-btn"
                          disabled={sIdx === 0}
                          onClick={() => moveSkill(cat, sIdx, -1)}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn"
                          disabled={sIdx === cat.items.length - 1}
                          onClick={() => moveSkill(cat, sIdx, 1)}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => setEditingSkill({ ...skill })}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn--outline btn--sm"
                          onClick={() => setDeleteTarget({ type: 'skill', item: skill })}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={(e) => handleAddSkill(e, cat)} className="admin-inline-add" style={{ flexWrap: 'wrap' }}>
                <input
                  type="text"
                  className="admin-input admin-input--sm"
                  style={{ flex: '2 1 200px' }}
                  placeholder={`Add skill to ${cat.name}...`}
                  value={newSkills[cat.id]?.name || ''}
                  onChange={(e) =>
                    setNewSkills((prev) => ({
                      ...prev,
                      [cat.id]: { ...prev[cat.id], name: e.target.value },
                    }))
                  }
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="admin-input admin-input--sm"
                  style={{ flex: '1 1 130px', maxWidth: '170px' }}
                  placeholder="Proficiency % (0=off)"
                  value={newSkills[cat.id]?.proficiency ?? ''}
                  onChange={(e) =>
                    setNewSkills((prev) => ({
                      ...prev,
                      [cat.id]: { ...prev[cat.id], proficiency: e.target.value },
                    }))
                  }
                />
                <button type="submit" className="btn btn--primary btn--sm">
                  + Add Skill
                </button>
              </form>
            </div>
          ))}
        </div>
      )}

      {editingSkill && (
        <div className="modal-overlay" role="presentation" onClick={() => setEditingSkill(null)}>
          <div className="modal admin-confirm-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>Edit Skill</h3>
            <form onSubmit={handleUpdateSkill}>
              <div className="admin-field">
                <label className="admin-label">Skill Name</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editingSkill.name}
                  onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                  required
                />
              </div>
              <div className="admin-field">
                <label className="admin-label">
                  Proficiency Level ({editingSkill.proficiency || 0}% — set 0 to hide bar)
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={editingSkill.proficiency || 0}
                  onChange={(e) => setEditingSkill({ ...editingSkill, proficiency: Number(e.target.value) })}
                />
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="btn btn--outline" onClick={() => setEditingSkill(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title={deleteTarget?.type === 'category' ? 'Delete Skill Category' : 'Delete Skill'}
        message={
          deleteTarget?.type === 'category'
            ? `Delete category "${deleteTarget?.item?.name}" and all skills inside it?`
            : `Remove skill "${deleteTarget?.item?.name}"?`
        }
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
