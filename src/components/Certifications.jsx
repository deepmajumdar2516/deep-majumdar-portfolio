import SectionHeading from './SectionHeading'
import Reveal from './Reveal'
import { resolveAssetUrl } from '../utils/assets'
import { sanitizeUrl } from '../lib/validation'

export default function Certifications({ certifications = [], sectionMeta, isAlt = true }) {
  const title = sectionMeta?.title || 'Certifications'
  const subtitle = sectionMeta?.description || 'Professional learning credentials'

  return (
    <section id="certifications" className={`section ${isAlt ? 'section--alt' : ''}`}>
      <div className="container">
        <Reveal as="div" effect="fade-in">
          <SectionHeading label="CREDENTIALS" title={title} subtitle={subtitle} />
        </Reveal>

        {certifications.length === 0 ? (
          <div className="card empty-state">No certifications published yet.</div>
        ) : (
          <div className="certs-grid">
            {certifications.map((cert, index) => {
              const pdfHref = resolveAssetUrl(cert.pdf_url || cert.pdf)
              const imgHref = resolveAssetUrl(cert.image_url)
              const verifyHref = sanitizeUrl(cert.credential_url)
              const dateLabel =
                cert.year || (cert.issue_date ? cert.issue_date.slice(0, 4) : '')

              return (
                <Reveal
                  key={cert.id || cert.title}
                  as="article"
                  className="cert-card card"
                  effect="slide-up"
                  delay={index * 70}
                >
                  {imgHref && (
                    <div className="cert-image-wrap">
                      <img src={imgHref} alt={cert.title} loading="lazy" />
                    </div>
                  )}
                  <span className="cert-provider">{cert.provider}</span>
                  <h3>{cert.title}</h3>
                  <p className="muted" style={{ flex: 1 }}>
                    {[dateLabel, cert.credential_id || cert.credential].filter(Boolean).join(' · ')}
                  </p>
                  {cert.expiry_date && (
                    <p className="muted" style={{ fontSize: '0.78rem', marginTop: 0 }}>
                      Expires: {cert.expiry_date}
                    </p>
                  )}
                  <div className="cert-actions">
                    {pdfHref && (
                      <a href={pdfHref} download className="btn btn--outline btn--sm">
                        Download PDF
                      </a>
                    )}
                    {verifyHref && (
                      <a href={verifyHref} target="_blank" rel="noreferrer" className="btn btn--ghost btn--sm">
                        Verify ↗
                      </a>
                    )}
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
