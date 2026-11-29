import { useEffect, useState } from 'react'
import SectionHeading from './SectionHeading'
import Reveal from './Reveal'
import { resolveAssetUrl } from '../utils/assets'
import { formatDateRange } from '../lib/validation'

const TYPE_LABELS = {
  'full-time': 'Full-time',
  internship: 'Internship',
  freelance: 'Freelance',
  'job-simulation': 'Job Simulation',
  volunteer: 'Volunteer',
}

function CertificateButton({ url, label = 'Download Certificate' }) {
  const [available, setAvailable] = useState(true)
  const resolved = resolveAssetUrl(url)

  useEffect(() => {
    if (!resolved) {
      setAvailable(false)
      return
    }
    // External Supabase/HTTPS URLs are trusted; local static paths are verified so 404 HTML is never downloaded as PDF
    if (resolved.startsWith('http://') || resolved.startsWith('https://')) {
      setAvailable(true)
      return
    }

    let active = true
    fetch(resolved, { method: 'HEAD' })
      .then((res) => {
        if (!active) return
        const ct = res.headers.get('content-type') || ''
        const isHtmlFallback = ct.includes('text/html')
        setAvailable(res.ok && !isHtmlFallback)
      })
      .catch(() => {
        if (active) setAvailable(false)
      })

    return () => {
      active = false
    }
  }, [resolved])

  if (!url) return null
  if (!available) {
    return (
      <span className="admin-badge" title="Upload certificate file via Admin Dashboard">
        Certificate pending upload
      </span>
    )
  }

  return (
    <a href={resolved} download className="btn btn--primary btn--sm">
      {label}
    </a>
  )
}

export default function Internship({ experience = [], sectionMeta, isAlt = false }) {
  const title = sectionMeta?.title || 'Experience & Internships'
  const subtitle =
    sectionMeta?.description || 'Industry experience, internships, and simulations'

  // Prioritize detailed roles (full-time, internship, freelance) first, then simulations/volunteer
  const sorted = [...experience].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))

  return (
    <section id="internship" className={`section ${isAlt ? 'section--alt' : ''}`}>
      <div className="container">
        <Reveal as="div" effect="fade-in">
          <SectionHeading label="EXPERIENCE" title={title} subtitle={subtitle} />
        </Reveal>

        {sorted.length === 0 ? (
          <div className="card empty-state">No experience entries published yet.</div>
        ) : (
          <div className="experience-cards-stack">
            {sorted.map((item, idx) => {
              const period = formatDateRange(
                item.start_date,
                item.end_date,
                item.currently_working,
                item.year
              )
              const hasRichDetails =
                item.responsibilities?.length > 0 || item.technologies?.length > 0 || item.certificate_url

              return (
                <Reveal
                  key={item.id || `${item.company}-${idx}`}
                  as="article"
                  className="internship-card card"
                  effect="slide-up"
                  delay={idx * 70}
                >
                  <div className="internship-header">
                    <div className="internship-title-row">
                      {item.company_logo_url && (
                        <img
                          src={resolveAssetUrl(item.company_logo_url)}
                          alt={item.company}
                          className="company-logo"
                          loading="lazy"
                        />
                      )}
                      <div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                          <h3 style={{ margin: 0 }}>{item.company}</h3>
                          <span className="project-badge">
                            {TYPE_LABELS[item.employment_type] || item.employment_type}
                          </span>
                        </div>
                        <p className="internship-role">{item.position}</p>
                        <p className="internship-meta">
                          {[item.project, period, item.location].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className="internship-actions">
                      <CertificateButton url={item.certificate_url} />
                      {item.supporting_docs?.map((docUrl, dIdx) => (
                        <a
                          key={dIdx}
                          href={resolveAssetUrl(docUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn--outline btn--sm"
                        >
                          Document ↗
                        </a>
                      ))}
                    </div>
                  </div>

                  {item.description && (!hasRichDetails || !item.responsibilities?.includes(item.description)) && (
                    <p className="muted" style={{ marginTop: 0 }}>{item.description}</p>
                  )}

                  {item.responsibilities?.length > 0 && (
                    <>
                      <h4 style={{ marginBottom: '0.5rem' }}>Responsibilities</h4>
                      <ul className="experience-bullets">
                        {item.responsibilities.map((r, rIdx) => (
                          <li key={rIdx}>{r}</li>
                        ))}
                      </ul>
                    </>
                  )}

                  {item.technologies?.length > 0 && (
                    <div className="project-tech" style={{ marginBottom: 0 }}>
                      {item.technologies.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  )}
                </Reveal>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
