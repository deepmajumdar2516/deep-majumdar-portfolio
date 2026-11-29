import { useEffect } from 'react'
import { formatDateRange } from '../lib/validation'

export default function ExperienceModal({ item, onClose }) {
  useEffect(() => {
    if (!item) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [item, onClose])

  if (!item) return null

  const period = formatDateRange(item.start_date, item.end_date, item.currently_working, item.year)

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="experience-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
          ×
        </button>
        {period && <p className="timeline-year">{period}</p>}
        <h3 id="experience-modal-title">{item.position || item.title}</h3>
        <p className="muted">
          {item.company || item.subtitle}
          {item.location ? ` · ${item.location}` : ''}
        </p>

        {item.description && (
          <div className="modal-block">
            <h4>Overview</h4>
            <p>{item.description}</p>
          </div>
        )}

        {item.responsibilities?.length > 0 && (
          <div className="modal-block">
            <h4>Key Responsibilities</h4>
            <ul className="modal-bullets">
              {item.responsibilities.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        {item.technologies?.length > 0 && (
          <div className="modal-block">
            <h4>Technologies</h4>
            <div className="project-tech">
              {item.technologies.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
