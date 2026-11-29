import SectionHeading from './SectionHeading'
import Reveal from './Reveal'

export default function Skills({ skillCategories = [], skills = [], sectionMeta, isAlt = false }) {
  const title = sectionMeta?.title || 'Skills'
  const subtitle = sectionMeta?.description || 'Technical proficiency by category'

  const grouped = skillCategories.map((cat) => ({
    ...cat,
    items: skills
      .filter((s) => s.category_id === cat.id)
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)),
  }))

  return (
    <section id="skills" className={`section ${isAlt ? 'section--alt' : ''}`}>
      <div className="container">
        <Reveal as="div" effect="fade-in">
          <SectionHeading label="TOOLKIT" title={title} subtitle={subtitle} />
        </Reveal>

        {grouped.length === 0 ? (
          <div className="card empty-state">No skills added yet.</div>
        ) : (
          <div className="skills-grid">
            {grouped.map((group, groupIndex) => {
              const hasProficiency = group.items.some((s) => (s.proficiency || 0) > 0)
              return (
                <Reveal
                  key={group.id || group.name}
                  as="div"
                  className="skill-group card"
                  effect="slide-up"
                  delay={groupIndex * 80}
                >
                  <h3>{group.name}</h3>
                  {hasProficiency ? (
                    <ul className="skill-bars">
                      {group.items.map((skill) => (
                        <li key={skill.id || skill.name}>
                          <div className="skill-label">
                            <span>{skill.name}</span>
                            {skill.proficiency > 0 && <span>{skill.proficiency}%</span>}
                          </div>
                          {skill.proficiency > 0 && (
                            <div className="skill-track">
                              <div className="skill-fill" style={{ width: `${skill.proficiency}%` }} />
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ul className="skill-chips">
                      {group.items.map((skill, itemIndex) => (
                        <li key={skill.id || skill.name} style={{ '--reveal-delay': `${itemIndex * 50}ms` }}>
                          {skill.name}
                        </li>
                      ))}
                    </ul>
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
