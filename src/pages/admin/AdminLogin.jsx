import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { isSupabaseConfigured } from '../../lib/supabase'
import { isValidEmail } from '../../lib/validation'
import ThemeToggle from '../../components/ThemeToggle'
import { useTheme } from '../../hooks/useTheme'
import toast from 'react-hot-toast'
import './admin.css'

export default function AdminLogin() {
  const { user, signIn } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const configured = isSupabaseConfigured()

  useEffect(() => {
    if (user) {
      navigate('/admin/dashboard', { replace: true })
    }
  }, [user, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    if (!configured) {
      setErrorMsg('Supabase environment variables are not configured yet. Follow the Supabase setup guide in README.md.')
      return
    }
    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.')
      return
    }
    if (!password || password.length < 6) {
      setErrorMsg('Please enter your password (minimum 6 characters).')
      return
    }

    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      toast.success('Welcome back!')
      navigate('/admin/dashboard', { replace: true })
    } catch (err) {
      const msg = err?.message || 'Invalid credentials'
      setErrorMsg(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="admin-login-page">
      <div style={{ position: 'fixed', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem' }}>
        <Link to="/" className="btn btn--outline btn--sm">
          ← Public Portfolio
        </Link>
        <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
      </div>

      <div className="admin-login-card">
        <div className="admin-login-header">
          <div className="brand-mark">DM</div>
          <h1>Admin Dashboard</h1>
          <p>Sign in with your administrator account to manage portfolio content.</p>
        </div>

        {!configured && (
          <div className="admin-alert admin-alert--warning">
            <strong>Supabase not configured:</strong> Add <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> to your <code>.env</code> file to enable authentication and database persistence.
          </div>
        )}

        {errorMsg && <div className="admin-alert admin-alert--warning">{errorMsg}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="admin-field">
            <label htmlFor="admin-email" className="admin-label">
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              className="admin-input"
              placeholder="admin@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="admin-field">
            <label htmlFor="admin-password" className="admin-label">
              Password
            </label>
            <div className="admin-inline-add">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className="admin-input"
                placeholder="••••••••"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => setShowPassword((s) => !s)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn--primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={submitting || !configured}
          >
            {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>
      </div>
    </div>
  )
}
