import { useState } from 'react'
import ThemeToggle from './ThemeToggle'
import VisitorCounter from './VisitorCounter'

export default function Navbar({
  navItems = [],
  brandName = 'Deep Majumdar',
  activeSection,
  isDark,
  onToggleTheme,
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  const initials = brandName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'DM'

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  return (
    <nav className="navbar" aria-label="Primary navigation">
      <div className="navbar-inner container">
        <button type="button" className="navbar-brand" onClick={() => scrollTo('home')}>
          <span className="brand-mark">{initials}</span>
          <span className="brand-text">{brandName}</span>
        </button>

        <button
          type="button"
          className="navbar-toggle"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <ul className={`navbar-links ${menuOpen ? 'is-open' : ''}`}>
          {navItems.map(({ id, label }) => (
            <li key={id}>
              <button
                type="button"
                className={activeSection === id ? 'active' : ''}
                onClick={() => scrollTo(id)}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>

        <div className="navbar-actions">
          <VisitorCounter />
          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>
      </div>
    </nav>
  )
}
