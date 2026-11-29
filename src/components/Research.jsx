import SectionHeading from './SectionHeading'
import Reveal from './Reveal'
import { resolveAssetUrl } from '../utils/assets'
import { sanitizeUrl } from '../lib/validation'

export default function Research({ research = [], sectionMeta, isAlt = false }) {
  const title = sectionMeta?.title || 'Research & Publications'
  const subtitle = sectionMeta?.description || 'Papers, publications, and ongoing studies'

  return (
    <section id="research" className={`section ${isAlt ? 'section--alt' : ''}`}>
      <div className="container">
        <Reveal as="div" effect="fade-in">
          <SectionHeading label="RESEARCH" title={title} subtitle={subtitle} />
        </Reveal>

        {research.length === 0 ? (
          <div className="card empty-state">No research entries published yet.</div>
        ) : (
          <div className="research-list">
            {research.map((paper, index) => {
              const paperPdf = resolveAssetUrl(paper.paper_url)
              const statusKey = (paper.status || 'draft').toLowerCase()
              const statusClass =
                statusKey === 'draft' ? 'status--draft' : 'status--planned'

              return (
                <Reveal
                  key={paper.id || paper.title}
                  as="article"
                  className="research-card card"
                  effect="slide-up"
                  delay={index * 70}
                >
                  <div className="research-meta" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
                    <span className={`status ${statusClass}`}>{paper.status}</span>
                    {paper.research_type && <span className="tag">{paper.research_type}</span>}
                    {paper.venue && <span className="muted">{paper.venue}</span>}
                    {paper.publication_date && <span className="muted">· {paper.publication_date}</span>}
                  </div>
                  <h3>{paper.title}</h3>
                  {paper.authors && <p className="research-authors">{paper.authors}</p>}
                  {paper.abstract && <p>{paper.abstract}</p>}

                  <div className="modal-links">
                    {paperPdf && (
                      <a href={paperPdf} target="_blank" rel="noreferrer" className="btn btn--primary btn--sm">
                        Read Paper PDF ↗
                      </a>
                    )}
                    {Array.isArray(paper.external_links) &&
                      paper.external_links.map((lnk, idx) => {
                        const href = sanitizeUrl(lnk.url)
                        return href ? (
                          <a
                            key={`${href}-${idx}`}
                            href={href}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn--outline btn--sm"
                          >
                            {lnk.label || 'External Link'} ↗
                          </a>
                        ) : null
                      })}
                  </div>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
