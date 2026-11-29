import { Link } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'
import ThemeToggle from '../components/ThemeToggle'

export default function NotFound() {
  const { isDark, toggleTheme } = useTheme()

  return (
    <div className="not-found-page">
      <div style={{ position: 'fixed', top: '1rem', right: '1rem' }}>
        <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
      </div>

      <div className="card not-found-card">
        <span className="section-label">ERROR 404</span>
        <h1>Page Not Found</h1>
        <p className="muted">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="hero-actions" style={{ justifyContent: 'center', marginTop: '1.5rem' }}>
          <Link to="/" className="btn btn--primary">
            Go to Portfolio
          </Link>
          <Link to="/admin/login" className="btn btn--outline">
            Admin Login
          </Link>
        </div>
      </div>
    </div>
  )
}
