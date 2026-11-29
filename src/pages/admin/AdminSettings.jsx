import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  deleteContactSubmission,
  getContactSubmissions,
  getDefaultSettings,
  getPortfolioSettings,
  getProfile,
  markContactSubmissionRead,
  safeCleanupUrls,
  upsertPortfolioSettings,
  upsertProfile,
} from '../../lib/api'
import { seedInitialPortfolioData } from '../../lib/seedData'
import { DEFAULT_SECTIONS } from '../../lib/sectionsConfig'
import { isValidEmail, isValidUrl } from '../../lib/validation'
import FileUpload from '../../components/admin/FileUpload'
import TagInput from '../../components/admin/TagInput'
import ConfirmModal from '../../components/admin/ConfirmModal'
import toast from 'react-hot-toast'

export default function AdminSettings() {
  const [searchParams] = useSearchParams()
  const [tab, setTab] = useState(searchParams.get('tab') || 'profile')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [seeding, setSeeding] = useState(false)

  const [profile, setProfile] = useState({
    full_name: '',
    title: '',
    tagline: '',
    intro: '',
    about_me: '',
    career_objective: '',
    photo_url: '',
    resume_url: '',
    email: '',
    phone: '',
    location: '',
    linkedin_url: '',
    linkedin_username: '',
    github_url: '',
    github_username: '',
    twitter_url: '',
    website_url: '',
    other_socials: [],
    interests: [],
    hero_content: {
      greeting: "Hello, I'm",
      primaryCtaLabel: 'Download Resume',
      secondaryCtaLabel: 'View Projects',
      availabilityBadge: 'Open to Software & Data Roles',
    },
  })

  const [settings, setSettings] = useState(getDefaultSettings())
  const [messages, setMessages] = useState([])
  const [newSocial, setNewSocial] = useState({ label: '', url: '' })
  const [newFaq, setNewFaq] = useState({ keywords: '', reply: '' })
  const [deleteMsgTarget, setDeleteMsgTarget] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [p, s, msgs] = await Promise.all([
        getProfile(),
        getPortfolioSettings(),
        getContactSubmissions().catch(() => []),
      ])

      setProfile((prev) => ({
        ...prev,
        ...p,
        hero_content: {
          ...prev.hero_content,
          ...(p?.hero_content || {}),
        },
        other_socials: Array.isArray(p?.other_socials) ? p.other_socials : [],
        interests: Array.isArray(p?.interests) ? p.interests : [],
      }))

      // Merge any newly added default sections seamlessly
      const existingSections = Array.isArray(s?.sections) ? s.sections : []
      const mergedSections = [...existingSections]
      for (const def of DEFAULT_SECTIONS) {
        if (!mergedSections.some((sec) => sec.id === def.id)) {
          mergedSections.push(def)
        }
      }
      mergedSections.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

      setSettings({
        ...getDefaultSettings(),
        ...s,
        sections: mergedSections,
        chatbot_responses: Array.isArray(s?.chatbot_responses) ? s.chatbot_responses : [],
      })

      setMessages(msgs || [])
    } catch (err) {
      toast.error(err.message || 'Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const saveProfile = async (e) => {
    e.preventDefault()
    if (!profile.full_name.trim()) {
      toast.error('Full name is required')
      return
    }
    if (profile.email && !isValidEmail(profile.email)) {
      toast.error('Please enter a valid email address')
      return
    }
    if (!isValidUrl(profile.linkedin_url) || !isValidUrl(profile.github_url)) {
      toast.error('Please enter valid social URLs')
      return
    }

    setSaving(true)
    try {
      await upsertProfile({
        full_name: profile.full_name.trim(),
        title: profile.title,
        tagline: profile.tagline,
        intro: profile.intro,
        about_me: profile.about_me,
        career_objective: profile.career_objective,
        photo_url: profile.photo_url,
        resume_url: profile.resume_url,
        email: profile.email.trim(),
        phone: profile.phone,
        location: profile.location,
        linkedin_url: profile.linkedin_url,
        linkedin_username: profile.linkedin_username,
        github_url: profile.github_url,
        github_username: profile.github_username,
        twitter_url: profile.twitter_url,
        website_url: profile.website_url,
        other_socials: profile.other_socials,
        interests: profile.interests,
        hero_content: profile.hero_content,
      })
      toast.success('Profile & personal settings saved')
    } catch (err) {
      toast.error(err.message || 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  const saveSettings = async (e) => {
    if (e) e.preventDefault()
    setSaving(true)
    try {
      const normalizedSections = settings.sections.map((sec, idx) => ({
        ...sec,
        order: idx,
      }))
      await upsertPortfolioSettings({
        sections: normalizedSections,
        chatbot_responses: settings.chatbot_responses,
        site_title: settings.site_title,
        site_description: settings.site_description,
        og_image_url: settings.og_image_url,
      })
      toast.success('Portfolio settings saved')
    } catch (err) {
      toast.error(err.message || 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const moveSection = (idx, dir) => {
    const target = idx + dir
    if (target < 0 || target >= settings.sections.length) return
    const next = [...settings.sections]
    const [moved] = next.splice(idx, 1)
    next.splice(target, 0, moved)
    setSettings((prev) => ({
      ...prev,
      sections: next.map((s, i) => ({ ...s, order: i })),
    }))
  }

  const updateSection = (idx, patch) => {
    setSettings((prev) => ({
      ...prev,
      sections: prev.sections.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }))
  }

  const addOtherSocial = () => {
    if (!newSocial.label.trim() || !isValidUrl(newSocial.url, false)) {
      toast.error('Enter a label and valid URL')
      return
    }
    setProfile((prev) => ({
      ...prev,
      other_socials: [...prev.other_socials, { label: newSocial.label.trim(), url: newSocial.url.trim() }],
    }))
    setNewSocial({ label: '', url: '' })
  }

  const addFaqRule = () => {
    if (!newFaq.keywords.trim() || !newFaq.reply.trim()) {
      toast.error('Enter keywords and reply')
      return
    }
    setSettings((prev) => ({
      ...prev,
      chatbot_responses: [
        ...prev.chatbot_responses,
        {
          keywords: newFaq.keywords
            .split(',')
            .map((k) => k.trim().toLowerCase())
            .filter(Boolean),
          reply: newFaq.reply.trim(),
        },
      ],
    }))
    setNewFaq({ keywords: '', reply: '' })
  }

  const handleToggleMessageRead = async (msg) => {
    try {
      await markContactSubmissionRead(msg.id, !msg.read)
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, read: !m.read } : m)))
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDeleteMessage = async () => {
    if (!deleteMsgTarget) return
    try {
      await deleteContactSubmission(deleteMsgTarget.id)
      setMessages((prev) => prev.filter((m) => m.id !== deleteMsgTarget.id))
      setDeleteMsgTarget(null)
      toast.success('Message deleted')
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleSeed = async () => {
    setSeeding(true)
    try {
      const seeded = await seedInitialPortfolioData()
      toast.success(seeded.length ? `Imported: ${seeded.join(', ')}` : 'All tables already have records.')
      await load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSeeding(false)
    }
  }

  if (loading) {
    return <div className="admin-panel">Loading portfolio settings...</div>
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Settings & Personal Info</h1>
          <p>Update profile, resume, contact details, section visibility, SEO, and messages.</p>
        </div>
      </div>

      <div className="admin-tabs">
        {[
          { id: 'profile', label: 'Personal & Hero' },
          { id: 'contact', label: 'Contact & Socials' },
          { id: 'sections', label: 'Sections & Navigation' },
          { id: 'seo', label: 'SEO & Chatbot' },
          { id: 'inbox', label: `Contact Inbox (${messages.filter((m) => !m.read).length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={`admin-tab ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <form className="admin-panel" onSubmit={saveProfile}>
          <h2>Personal Information & Hero Content</h2>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-label">Full Name *</label>
              <input
                type="text"
                className="admin-input"
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                required
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Professional Title</label>
              <input
                type="text"
                className="admin-input"
                value={profile.title}
                onChange={(e) => setProfile({ ...profile, title: e.target.value })}
              />
            </div>

            <div className="admin-field admin-field--full">
              <label className="admin-label">Tagline</label>
              <input
                type="text"
                className="admin-input"
                value={profile.tagline}
                onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Hero Greeting</label>
              <input
                type="text"
                className="admin-input"
                value={profile.hero_content?.greeting || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    hero_content: { ...profile.hero_content, greeting: e.target.value },
                  })
                }
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Hero Status Badge</label>
              <input
                type="text"
                className="admin-input"
                value={profile.hero_content?.availabilityBadge || ''}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    hero_content: { ...profile.hero_content, availabilityBadge: e.target.value },
                  })
                }
              />
            </div>

            <div className="admin-field admin-field--full">
              <label className="admin-label">Introduction (Hero)</label>
              <textarea
                className="admin-textarea"
                rows={3}
                value={profile.intro}
                onChange={(e) => setProfile({ ...profile, intro: e.target.value })}
              />
            </div>

            <div className="admin-field admin-field--full">
              <label className="admin-label">About Me (Detailed Bio)</label>
              <textarea
                className="admin-textarea"
                rows={4}
                value={profile.about_me}
                onChange={(e) => setProfile({ ...profile, about_me: e.target.value })}
              />
            </div>

            <div className="admin-field admin-field--full">
              <label className="admin-label">Career Objective</label>
              <textarea
                className="admin-textarea"
                rows={3}
                value={profile.career_objective}
                onChange={(e) => setProfile({ ...profile, career_objective: e.target.value })}
              />
            </div>

            <div className="admin-field admin-field--full">
              <TagInput
                label="Areas of Interest"
                values={profile.interests}
                onChange={(interests) => setProfile({ ...profile, interests })}
                placeholder="Add interest and press Enter..."
              />
            </div>

            <div className="admin-field">
              <FileUpload
                label="Profile Photograph"
                accept="image"
                folder="profile/photos"
                value={profile.photo_url}
                onChange={(photo_url) => setProfile({ ...profile, photo_url })}
                onRemovePrevious={(url) => safeCleanupUrls([url])}
              />
            </div>

            <div className="admin-field">
              <FileUpload
                label="Resume PDF"
                accept="pdf"
                folder="profile/resume"
                value={profile.resume_url}
                onChange={(resume_url) => setProfile({ ...profile, resume_url })}
                onRemovePrevious={(url) => safeCleanupUrls([url])}
              />
            </div>
          </div>

          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Personal Info'}
          </button>
        </form>
      )}

      {tab === 'contact' && (
        <form className="admin-panel" onSubmit={saveProfile}>
          <h2>Contact Details & Social Profiles</h2>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label className="admin-label">Email Address</label>
              <input
                type="email"
                className="admin-input"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Phone Number</label>
              <input
                type="text"
                className="admin-input"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>

            <div className="admin-field admin-field--full">
              <label className="admin-label">Location</label>
              <input
                type="text"
                className="admin-input"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">LinkedIn URL</label>
              <input
                type="url"
                className="admin-input"
                value={profile.linkedin_url}
                onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">LinkedIn Handle</label>
              <input
                type="text"
                className="admin-input"
                value={profile.linkedin_username}
                onChange={(e) => setProfile({ ...profile, linkedin_username: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">GitHub URL</label>
              <input
                type="url"
                className="admin-input"
                value={profile.github_url}
                onChange={(e) => setProfile({ ...profile, github_url: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">GitHub Username (for live stats)</label>
              <input
                type="text"
                className="admin-input"
                value={profile.github_username}
                onChange={(e) => setProfile({ ...profile, github_username: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Twitter / X URL</label>
              <input
                type="url"
                className="admin-input"
                value={profile.twitter_url}
                onChange={(e) => setProfile({ ...profile, twitter_url: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Personal Website URL</label>
              <input
                type="url"
                className="admin-input"
                value={profile.website_url}
                onChange={(e) => setProfile({ ...profile, website_url: e.target.value })}
              />
            </div>

            <div className="admin-field admin-field--full">
              <label className="admin-label">Other Social Profiles</label>
              <div className="admin-inline-add" style={{ flexWrap: 'wrap' }}>
                <input
                  type="text"
                  className="admin-input admin-input--sm"
                  placeholder="Platform (e.g. Kaggle, LeetCode)"
                  value={newSocial.label}
                  onChange={(e) => setNewSocial({ ...newSocial, label: e.target.value })}
                />
                <input
                  type="url"
                  className="admin-input admin-input--sm"
                  placeholder="https://..."
                  value={newSocial.url}
                  onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
                />
                <button type="button" className="btn btn--outline btn--sm" onClick={addOtherSocial}>
                  + Add Profile
                </button>
              </div>
              {profile.other_socials?.length > 0 && (
                <div className="admin-list-items">
                  {profile.other_socials.map((s, idx) => (
                    <div key={`${s.label}-${idx}`} className="admin-list-pill">
                      <span>
                        <strong>{s.label}:</strong> {s.url}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setProfile((prev) => ({
                            ...prev,
                            other_socials: prev.other_socials.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Contact Details'}
          </button>
        </form>
      )}

      {tab === 'sections' && (
        <form className="admin-panel" onSubmit={saveSettings}>
          <h2>Navigation & Section Management</h2>
          <p className="muted" style={{ marginBottom: '1rem' }}>
            Hide or show sections without deleting content, edit titles/descriptions, and reorder sections.
          </p>

          <div className="admin-table-wrap" style={{ marginBottom: '1.25rem' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Visible</th>
                  <th>Nav Label</th>
                  <th>Section Title</th>
                  <th>Subtitle / Description</th>
                </tr>
              </thead>
              <tbody>
                {settings.sections.map((sec, idx) => (
                  <tr key={sec.id}>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-icon-btn"
                          disabled={idx === 0}
                          onClick={() => moveSection(idx, -1)}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn"
                          disabled={idx === settings.sections.length - 1}
                          onClick={() => moveSection(idx, 1)}
                        >
                          ↓
                        </button>
                      </div>
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        checked={sec.enabled !== false}
                        onChange={(e) => updateSection(idx, { enabled: e.target.checked })}
                        aria-label={`Enable ${sec.id}`}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="admin-input admin-input--sm"
                        value={sec.label || ''}
                        onChange={(e) => updateSection(idx, { label: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="admin-input admin-input--sm"
                        value={sec.title || ''}
                        onChange={(e) => updateSection(idx, { title: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="admin-input admin-input--sm"
                        value={sec.description || ''}
                        onChange={(e) => updateSection(idx, { description: e.target.value })}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Section Settings'}
          </button>
        </form>
      )}

      {tab === 'seo' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <form className="admin-panel" onSubmit={saveSettings}>
            <h2>SEO & Custom Chatbot FAQ</h2>
            <div className="admin-form-grid">
              <div className="admin-field admin-field--full">
                <label className="admin-label">Site Title</label>
                <input
                  type="text"
                  className="admin-input"
                  value={settings.site_title || ''}
                  onChange={(e) => setSettings({ ...settings, site_title: e.target.value })}
                />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Meta Description</label>
                <textarea
                  className="admin-textarea"
                  rows={2}
                  value={settings.site_description || ''}
                  onChange={(e) => setSettings({ ...settings, site_description: e.target.value })}
                />
              </div>
              <div className="admin-field admin-field--full">
                <FileUpload
                  label="Social Sharing (Open Graph) Image"
                  accept="image"
                  folder="seo"
                  value={settings.og_image_url || ''}
                  onChange={(og_image_url) => setSettings({ ...settings, og_image_url })}
                />
              </div>
              <div className="admin-field admin-field--full">
                <label className="admin-label">Custom Chatbot FAQ Rules (supplements live DB answers)</label>
                <div className="admin-form-grid">
                  <input
                    type="text"
                    className="admin-input admin-input--sm"
                    placeholder="Comma-separated keywords (e.g. availability, relocate, visa)"
                    value={newFaq.keywords}
                    onChange={(e) => setNewFaq({ ...newFaq, keywords: e.target.value })}
                  />
                  <div className="admin-inline-add">
                    <input
                      type="text"
                      className="admin-input admin-input--sm"
                      placeholder="Bot reply..."
                      value={newFaq.reply}
                      onChange={(e) => setNewFaq({ ...newFaq, reply: e.target.value })}
                    />
                    <button type="button" className="btn btn--outline btn--sm" onClick={addFaqRule}>
                      + Add Rule
                    </button>
                  </div>
                </div>
                {settings.chatbot_responses?.length > 0 && (
                  <div className="admin-list-items">
                    {settings.chatbot_responses.map((rule, idx) => (
                      <div key={idx} className="admin-list-pill">
                        <span>
                          <strong>[{Array.isArray(rule.keywords) ? rule.keywords.join(', ') : rule.keywords}]</strong>{' '}
                          → {rule.reply}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSettings((prev) => ({
                              ...prev,
                              chatbot_responses: prev.chatbot_responses.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save SEO & Chatbot'}
            </button>
          </form>

          <div className="admin-panel">
            <h3>Initial Data Sync</h3>
            <p className="muted" style={{ marginBottom: '1rem' }}>
              Safely import your original portfolio JSON data into any empty database tables without overwriting existing entries.
            </p>
            <button type="button" className="btn btn--outline" onClick={handleSeed} disabled={seeding}>
              {seeding ? 'Syncing...' : 'Import Missing Initial Data'}
            </button>
          </div>
        </div>
      )}

      {tab === 'inbox' && (
        <div className="admin-panel">
          <h2>Contact Form Submissions</h2>
          {messages.length === 0 ? (
            <p className="muted">No contact submissions received yet.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>From</th>
                    <th>Subject & Message</th>
                    <th>Received</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {messages.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <span className={`admin-badge ${m.read ? '' : 'admin-badge--featured'}`}>
                          {m.read ? 'Read' : 'Unread'}
                        </span>
                      </td>
                      <td>
                        <strong>{m.name}</strong>
                        <div className="muted" style={{ fontSize: '0.8rem' }}>
                          <a href={`mailto:${m.email}`}>{m.email}</a>
                        </div>
                      </td>
                      <td>
                        {m.subject && <strong>{m.subject}</strong>}
                        <p style={{ margin: '0.25rem 0 0', fontSize: '0.86rem' }}>{m.message}</p>
                      </td>
                      <td>{new Date(m.created_at).toLocaleString()}</td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            onClick={() => handleToggleMessageRead(m)}
                          >
                            {m.read ? 'Mark Unread' : 'Mark Read'}
                          </button>
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            onClick={() => setDeleteMsgTarget(m)}
                          >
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
        </div>
      )}

      <ConfirmModal
        open={!!deleteMsgTarget}
        title="Delete Message"
        message={`Delete message from "${deleteMsgTarget?.name}"?`}
        onConfirm={handleDeleteMessage}
        onCancel={() => setDeleteMsgTarget(null)}
      />
    </div>
  )
}
