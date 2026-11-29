import SectionHeading from './SectionHeading'
import Reveal from './Reveal'
import { resolveAssetUrl } from '../utils/assets'
import { sanitizeUrl } from '../lib/validation'

export default function Achievements({ achievements = [], sectionMeta, isAlt = false }) {
  const title = sectionMeta?.title || 'Achievements'
  const subtitle = sectionMeta?.description || 'Competitions and leadership'

  return (
    <section id="achievements" className={`section ${isAlt ? 'section--alt' : ''}`}>
      <div className="container">
        <Reveal as="div" effect="fade-in">
          <SectionHeading label="HONORS" title={title} subtitle={subtitle} />
        </Reveal>

        {achievements.length === 0 ? (
          <div className="card empty-state">No achievements published yet.</div>
        ) : (
          <div className="achievements-grid">
            {achievements.map((a, index) => {
              const linkHref = sanitizeUrl(a.link)
              const imgHref = resolveAssetUrl(a.image_url)
              const docHref = a.supporting_docs?.[0] ? resolveAssetUrl(a.supporting_docs[0]) : ''

              return (
                <Reveal
                  key={a.id || a.title}
                  as="article"
                  className="achievement-card card"
                  effect="slide-up"
                  delay={index * 70}
                >
                  {imgHref && (
                    <div className="cert-image-wrap">
                      <img src={imgHref} alt={a.title} loading="lazy" />
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="achievement-year">{a.year || a.date?.slice(0, 4)}</span>
                    {a.achievement_type && <span className="tag">{a.achievement_type}</span>}
                  </div>
                  <h3>{a.title}</h3>
                  {a.organization && <p className="achievement-org">{a.organization}</p>}
                  <p style={{ flex: 1 }}>{a.description}</p>

                  {(linkHref || docHref) && (
                    <div className="cert-actions">
                      {linkHref && (
                        <a href={linkHref} target="_blank" rel="noreferrer" className="btn btn--outline btn--sm">
                          View Link ↗
                        </a>
                      )}
                      {docHref && (
                        <a href={docHref} target="_blank" rel="noreferrer" className="btn btn--ghost btn--sm">
                          Document ↗
                        </a>
                      )}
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
