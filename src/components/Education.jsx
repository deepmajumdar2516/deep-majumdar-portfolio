import SectionHeading from './SectionHeading'
import Reveal from './Reveal'
import { resolveAssetUrl } from '../utils/assets'
import { formatDateRange } from '../lib/validation'

export default function Education({ education = [], sectionMeta, isAlt = true }) {
  const title = sectionMeta?.title || 'Education'
  const subtitle = sectionMeta?.description || 'Academic background'

  return (
    <section id="education" className={`section ${isAlt ? 'section--alt' : ''}`}>
      <div className="container">
        <Reveal as="div" effect="fade-in">
          <SectionHeading label="ACADEMICS" title={title} subtitle={subtitle} />
        </Reveal>
        <Reveal as="div" className="table-wrap card" effect="fade-up">
          {education.length === 0 ? (
            <p className="empty-state">No education entries published yet.</p>
          ) : (
            <table className="edu-table">
              <thead>
                <tr>
                  <th>Degree &amp; Program</th>
                  <th>Institution</th>
                  <th>Location</th>
                  <th>Period</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {education.map((row) => {
                  const period =
                    row.period || formatDateRange(row.start_date, row.end_date, false, '')
                  return (
                    <tr key={row.id || row.degree}>
                      <td>
                        <strong>{row.degree}</strong>
                        {row.specialization && <small>{row.specialization}</small>}
                        {row.description && <small>{row.description}</small>}
                        {row.supporting_docs?.length > 0 && (
                          <div style={{ marginTop: '0.35rem' }}>
                            <a
                              href={resolveAssetUrl(row.supporting_docs[0])}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn--ghost btn--sm"
                            >
                              Document ↗
                            </a>
                          </div>
                        )}
                      </td>
                      <td>{row.institution}</td>
                      <td>{row.location}</td>
                      <td>{period}</td>
                      <td>
                        {row.score ? <span className="edu-score-pill">{row.score}</span> : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </Reveal>
      </div>
    </section>
  )
}
