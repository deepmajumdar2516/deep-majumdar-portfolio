import { useEffect } from 'react'
import { formatDateRange, sanitizeUrl } from '../lib/validation'
import { resolveAssetUrl } from '../utils/assets'
import ImageCarousel from './ImageCarousel'

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [project, onClose])

  if (!project) return null

  const gallery = [
    ...(project.thumbnail_url ? [project.thumbnail_url] : []),
    ...(project.screenshots || []),
  ].filter((item, idx, arr) => item && arr.indexOf(item) === idx)

  const timelineText = formatDateRange(
    project.start_date,
    project.completion_date,
    false,
    project.year ? String(project.year) : ''
  )

  const githubHref = sanitizeUrl(project.github_url || project.github)
  const demoHref = sanitizeUrl(project.demo_url || project.demo)
  const reportHref = resolveAssetUrl(project.report_url || project.report)

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div
        className="modal modal--wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
          ×
        </button>

        <div className="project-modal-header">
          <div>
            {timelineText && <span className="timeline-year">{timelineText}</span>}
            <h3 id="modal-title" style={{ margin: '0.25rem 0' }}>{project.name}</h3>
          </div>
          {project.featured && <span className="project-badge">Featured</span>}
        </div>

        <ImageCarousel images={gallery} altPrefix={project.name} />

        <p>{project.detailed_description || project.short_description || project.description}</p>

        {(project.problem_statement || project.problemSolved) && (
          <div className="modal-block">
            <h4>Problem Statement</h4>
            <p>{project.problem_statement || project.problemSolved}</p>
          </div>
        )}

        {project.solution && (
          <div className="modal-block">
            <h4>Solution</h4>
            <p>{project.solution}</p>
          </div>
        )}

        {project.key_features?.length > 0 && (
          <div className="modal-block">
            <h4>Key Features</h4>
            <ul className="modal-bullets">
              {project.key_features.map((feat, i) => (
                <li key={i}>{feat}</li>
              ))}
            </ul>
          </div>
        )}

        {project.technologies?.length > 0 && (
          <div className="modal-block">
            <h4>Technologies</h4>
            <div className="project-tech">
              {project.technologies.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        )}

        <div className="modal-links">
          {githubHref && (
            <a href={githubHref} target="_blank" rel="noreferrer" className="btn btn--primary">
              GitHub Repository
            </a>
          )}
          {demoHref && (
            <a href={demoHref} target="_blank" rel="noreferrer" className="btn btn--outline">
              Live Demo ↗
            </a>
          )}
          {reportHref && (
            <a href={reportHref} download className="btn btn--ghost">
              Download PDF Report
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
