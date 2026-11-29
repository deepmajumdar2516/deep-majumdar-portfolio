import { useState } from 'react'
import { getDefaultProfilePhoto, resolveAssetUrl } from '../utils/assets'

export default function Hero({ profile }) {
  const [photoFailed, setPhotoFailed] = useState(false)

  const name = profile?.full_name || 'Deep Majumdar'
  const tagline = profile?.tagline || profile?.title || ''
  const intro = profile?.intro || ''
  const hero = profile?.hero_content || {}
  const resumeHref = resolveAssetUrl(profile?.resume_url || 'resume.pdf')
  const photoHref = resolveAssetUrl(profile?.photo_url || getDefaultProfilePhoto())
  const githubUrl = profile?.github_url || ''
  const linkedinUrl = profile?.linkedin_url || ''

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'DM'

  return (
    <section id="home" className="hero section">
      <div className="container hero-grid">
        <div className="hero-content animate-in">
          {hero.availabilityBadge && (
            <div className="hero-status-pill">
              <span className="visitor-dot" aria-hidden="true" />
              <span>{hero.availabilityBadge}</span>
            </div>
          )}
          <p className="hero-greeting">{hero.greeting || "Hello, I'm"}</p>
          <h1>{name}</h1>
          <p className="hero-title">{tagline}</p>
          <p className="hero-intro">{intro}</p>
          <div className="hero-actions">
            {resumeHref && (
              <a href={resumeHref} download className="btn btn--primary">
                {hero.primaryCtaLabel || 'Download Resume'}
              </a>
            )}
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
            >
              {hero.secondaryCtaLabel || 'View Projects'}
            </button>
            {githubUrl && (
              <a href={githubUrl} target="_blank" rel="noreferrer" className="btn btn--ghost">
                GitHub
              </a>
            )}
            {linkedinUrl && (
              <a href={linkedinUrl} target="_blank" rel="noreferrer" className="btn btn--outline">
                LinkedIn
              </a>
            )}
          </div>
        </div>

        <div className="hero-visual animate-in delay-1">
          <div className="hero-photo-wrap">
            {!photoFailed && (
              <img
                src={photoHref}
                alt={`${name} profile`}
                className="hero-photo"
                onError={() => setPhotoFailed(true)}
              />
            )}
            <div className={`hero-photo-fallback ${photoFailed ? 'visible' : ''}`} aria-hidden={!photoFailed}>
              <span>{initials}</span>
              <small>{name}</small>
            </div>
            <div className="hero-ring" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  )
}
