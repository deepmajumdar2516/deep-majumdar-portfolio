import SectionHeading from './SectionHeading'
import ExperienceTimeline from './ExperienceTimeline'
import Reveal from './Reveal'

export default function About({ profile, experience = [], sectionMeta, isAlt = false }) {
  const title = sectionMeta?.title || 'About Me'
  const subtitle = sectionMeta?.description || 'Background, goals, and focus areas'
  const bio = profile?.about_me || profile?.intro || ''
  const objective = profile?.career_objective || ''
  const interests = profile?.interests || []

  return (
    <section id="about" className={`section ${isAlt ? 'section--alt' : ''}`}>
      <div className="container">
        <Reveal as="div" effect="fade-in">
          <SectionHeading label="ABOUT" title={title} subtitle={subtitle} />
        </Reveal>
        <div className="about-grid">
          <Reveal as="div" className="about-text card" effect="fade-up">
            {bio && <p>{bio}</p>}
            {objective && (
              <>
                <h3>Career Objective</h3>
                <p>{objective}</p>
              </>
            )}
            {interests.length > 0 && (
              <>
                <h3>Areas of Interest</h3>
                <ul className="interest-list">
                  {interests.map((item, index) => (
                    <li key={item} style={{ '--reveal-delay': `${index * 60}ms` }}>
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Reveal>
          <ExperienceTimeline experience={experience} />
        </div>
      </div>
    </section>
  )
}
