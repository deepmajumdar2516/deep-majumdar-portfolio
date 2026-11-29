import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getAnalyticsSummary,
  getDashboardStats,
  getRecentActivity,
} from '../../lib/api'
import { seedInitialPortfolioData } from '../../lib/seedData'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [activity, setActivity] = useState({ recentlyAdded: [], recentlyUpdated: [] })
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)

  const loadData = async () => {
    setLoading(true)
    try {
      const [s, a, act] = await Promise.all([
        getDashboardStats(),
        getAnalyticsSummary(),
        getRecentActivity(),
      ])
      setStats(s)
      setAnalytics(a)
      setActivity(act)
    } catch (err) {
      toast.error(err.message || 'Failed to load dashboard metrics')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSeed = async () => {
    setSeeding(true)
    try {
      const seeded = await seedInitialPortfolioData()
      if (seeded.length === 0) {
        toast.success('Database already populated — no existing records overwritten.')
      } else {
        toast.success(`Imported: ${seeded.join(', ')}`)
        await loadData()
      }
    } catch (err) {
      toast.error(err.message || 'Failed to seed initial data')
    } finally {
      setSeeding(false)
    }
  }

  const statCards = stats
    ? [
        { label: 'Projects', value: stats.projects, to: '/admin/projects', sub: 'Manage portfolio work' },
        { label: 'Certifications', value: stats.certifications, to: '/admin/certifications', sub: 'Credentials & PDFs' },
        { label: 'Experience', value: stats.experience, to: '/admin/experience', sub: 'Roles & simulations' },
        { label: 'Education', value: stats.education, to: '/admin/education', sub: 'Degrees & courses' },
        { label: 'Skills', value: stats.skills, to: '/admin/skills', sub: 'Across categories' },
        { label: 'Achievements', value: stats.achievements, to: '/admin/achievements', sub: 'Awards & hackathons' },
        { label: 'Research', value: stats.research, to: '/admin/research', sub: 'Papers & studies' },
        { label: 'Blog Articles', value: stats.blog, to: '/admin/blog', sub: 'Posts & drafts' },
        {
          label: 'Total Visitors',
          value: analytics?.total ?? stats.visitors,
          to: '/admin/settings',
          sub: `${analytics?.today ?? 0} today · ${analytics?.thisWeek ?? 0} this week`,
        },
        {
          label: 'Unread Messages',
          value: stats.unreadMessages ?? 0,
          to: '/admin/settings?tab=inbox',
          sub: 'Contact submissions',
        },
      ]
    : []

  const isEmptyDatabase =
    stats &&
    stats.projects === 0 &&
    stats.certifications === 0 &&
    stats.experience === 0 &&
    stats.education === 0

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Manage every section of your portfolio dynamically from one place.</p>
        </div>
        <button
          type="button"
          className="btn btn--outline btn--sm"
          onClick={loadData}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {isEmptyDatabase && (
        <div className="admin-panel" style={{ borderColor: 'var(--accent)' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>First-Time Database Setup</h2>
          <p className="muted" style={{ marginBottom: '1rem' }}>
            Your Supabase tables are currently empty. Import your existing portfolio content (projects,
            certifications, experience, education, skills, achievements, and profile) into PostgreSQL with one click.
          </p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleSeed}
            disabled={seeding}
          >
            {seeding ? 'Importing portfolio data...' : 'Import Existing Portfolio Data'}
          </button>
        </div>
      )}

      {loading && !stats ? (
        <div className="admin-panel">Loading dashboard overview...</div>
      ) : (
        <>
          <div className="admin-stats-grid">
            {statCards.map((card) => (
              <Link key={card.label} to={card.to} className="admin-stat-card">
                <div className="admin-stat-label">{card.label}</div>
                <div className="admin-stat-value">{card.value}</div>
                <div className="admin-stat-sub">{card.sub}</div>
              </Link>
            ))}
          </div>

          <div className="admin-panel">
            <h2>Quick Actions</h2>
            <div className="admin-quick-actions">
              <Link to="/admin/projects?new=1" className="btn btn--primary btn--sm">
                + Add Project
              </Link>
              <Link to="/admin/certifications?new=1" className="btn btn--outline btn--sm">
                + Add Certification
              </Link>
              <Link to="/admin/experience?new=1" className="btn btn--outline btn--sm">
                + Add Experience
              </Link>
              <Link to="/admin/education?new=1" className="btn btn--outline btn--sm">
                + Add Education
              </Link>
              <Link to="/admin/skills" className="btn btn--outline btn--sm">
                + Manage Skills
              </Link>
              <Link to="/admin/achievements?new=1" className="btn btn--outline btn--sm">
                + Add Achievement
              </Link>
              <Link to="/admin/research?new=1" className="btn btn--outline btn--sm">
                + Add Research
              </Link>
              <Link to="/admin/blog?new=1" className="btn btn--outline btn--sm">
                + Write Article
              </Link>
              <Link to="/admin/settings" className="btn btn--ghost btn--sm">
                Portfolio Settings
              </Link>
            </div>
          </div>

          <div className="admin-two-col">
            <div className="admin-panel">
              <h3>Recently Added Content</h3>
              {activity.recentlyAdded.length === 0 ? (
                <p className="muted">No items added yet.</p>
              ) : (
                <ul className="admin-activity-list">
                  {activity.recentlyAdded.map((item) => (
                    <li key={`add-${item.type}-${item.id}`} className="admin-activity-item">
                      <div>
                        <Link to={item.route}>{item.title}</Link>
                        <div className="muted" style={{ fontSize: '0.78rem' }}>
                          {item.type}
                        </div>
                      </div>
                      <span className="admin-badge">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="admin-panel">
              <h3>Recently Updated Content</h3>
              {activity.recentlyUpdated.length === 0 ? (
                <p className="muted">No recent updates yet.</p>
              ) : (
                <ul className="admin-activity-list">
                  {activity.recentlyUpdated.map((item) => (
                    <li key={`upd-${item.type}-${item.id}`} className="admin-activity-item">
                      <div>
                        <Link to={item.route}>{item.title}</Link>
                        <div className="muted" style={{ fontSize: '0.78rem' }}>
                          {item.type}
                        </div>
                      </div>
                      <span className="admin-badge">
                        {new Date(item.updated_at).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
