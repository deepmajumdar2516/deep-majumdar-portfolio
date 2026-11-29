import { useState } from 'react'
import { formatDateRange } from '../lib/validation'
import ExperienceModal from './ExperienceModal'
import Reveal from './Reveal'

export default function ExperienceTimeline({ experience = [] }) {
  const [selected, setSelected] = useState(null)

  return (
    <div className="timeline card">
      <h3>Career &amp; Simulation Timeline</h3>
      {experience.length === 0 ? (
        <p className="muted">No timeline entries added yet.</p>
      ) : (
        <ul className="timeline-list">
          {experience.map((item, index) => {
            const period = formatDateRange(
              item.start_date,
              item.end_date,
              item.currently_working,
              item.year
            )
            return (
              <li key={item.id || `${item.company}-${index}`} className="timeline-item">
                <Reveal as="div" className="timeline-item-inner" effect="slide-up" delay={index * 90}>
                  <button
                    type="button"
                    className="timeline-dot"
                    aria-label={`${period}: ${item.position || item.title}`}
                    onClick={() => setSelected(item)}
                  />
                  <div className="timeline-body">
                    {period && <span className="timeline-year">{period}</span>}
                    <strong>{item.position || item.title}</strong>
                    <em>{item.company || item.subtitle}</em>
                    {item.description && <p>{item.description}</p>}
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      style={{ marginTop: '0.5rem' }}
                      onClick={() => setSelected(item)}
                    >
                      View details →
                    </button>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ul>
      )}
      <ExperienceModal item={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
