import SectionHeading from './SectionHeading'
import Reveal from './Reveal'
import { resolveAssetUrl } from '../utils/assets'

export default function ResumeSection({ profile, sectionMeta, isAlt = false }) {
  const title = sectionMeta?.title || 'Resume'
  const subtitle = sectionMeta?.description || 'View online or download PDF'
  const resumeHref = resolveAssetUrl(profile?.resume_url || 'resume.pdf')

  return (
    <section id="resume" className={`section ${isAlt ? 'section--alt' : ''}`}>
      <div className="container">
        <Reveal as="div" effect="fade-in">
          <SectionHeading label="CURRICULUM VITAE" title={title} subtitle={subtitle} />
        </Reveal>
        <Reveal as="div" className="resume-panel card" effect="slide-up">
          {!resumeHref ? (
            <p className="empty-state">Resume PDF has not been uploaded yet.</p>
          ) : (
            <>
              <div className="resume-actions">
                <a href={resumeHref} target="_blank" rel="noreferrer" className="btn btn--outline">
                  View PDF ↗
                </a>
                <a href={resumeHref} download className="btn btn--primary">
                  Download Resume PDF
                </a>
              </div>
              <iframe
                title="Resume preview"
                src={resumeHref}
                className="resume-frame"
                loading="lazy"
              />
            </>
          )}
        </Reveal>
      </div>
    </section>
  )
}
