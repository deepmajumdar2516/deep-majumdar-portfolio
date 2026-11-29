import { Link } from 'react-router-dom'
import { sanitizeUrl } from '../lib/validation'

export default function Footer({ profile }) {
  const year = new Date().getFullYear()
  const name = profile?.full_name || 'Deep Majumdar'
  const github = sanitizeUrl(profile?.github_url)
  const linkedin = sanitizeUrl(profile?.linkedin_url)
  const email = (profile?.email || '').replace(/\s+/g, '')

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>
          © {year} {name}. Built with React, Vite &amp; Supabase.
        </p>
        <div className="footer-links">
          {github && (
            <a href={github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          )}
          {linkedin && (
            <a href={linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          )}
          {email && <a href={`mailto:${email}`}>Email</a>}
          <Link to="/admin/login">Admin</Link>
        </div>
      </div>
    </footer>
  )
}
