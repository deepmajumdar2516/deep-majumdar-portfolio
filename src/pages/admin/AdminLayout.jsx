import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../hooks/useTheme'
import ThemeToggle from '../../components/ThemeToggle'
import toast from 'react-hot-toast'
import './admin.css'

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Overview' },
  { to: '/admin/projects', label: 'Projects' },
  { to: '/admin/certifications', label: 'Certifications' },
  { to: '/admin/experience', label: 'Experience' },
  { to: '/admin/education', label: 'Education' },
  { to: '/admin/skills', label: 'Skills' },
  { to: '/admin/achievements', label: 'Achievements' },
  { to: '/admin/research', label: 'Research' },
  { to: '/admin/blog', label: 'Blog' },
  { to: '/admin/settings', label: 'Settings & Inbox' },
]

export default function AdminLayout() {
  const { user, signOut } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleSignOut = async () => {
    try {
      await signOut()
      toast.success('Signed out')
      navigate('/admin/login')
    } catch (err) {
      toast.error(err.message || 'Sign out failed')
    }
  }

  return (
    <div className="admin-shell">
      <div
        className={`admin-sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Admin navigation">
        <div className="admin-sidebar-header">
          <Link to="/admin/dashboard" className="admin-brand" onClick={() => setSidebarOpen(false)}>
            <span className="brand-mark">DM</span>
            <span>Portfolio CMS</span>
          </Link>
        </div>

        <nav className="admin-nav">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-pill" title={user?.email}>
            Signed in: <strong>{user?.email}</strong>
          </div>
          <Link to="/" className="btn btn--outline btn--sm" target="_blank" rel="noreferrer">
            View Public Portfolio ↗
          </Link>
          <button type="button" className="btn btn--ghost btn--sm" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label="Toggle admin menu"
            >
              ☰ Menu
            </button>
            <span className="muted" style={{ fontSize: '0.85rem' }}>
              Dynamic Content Management
            </span>
          </div>
          <div className="admin-topbar-right">
            <Link to="/" className="btn btn--outline btn--sm">
              Public Site
            </Link>
            <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
