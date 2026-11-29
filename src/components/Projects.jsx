import { useMemo, useState } from 'react'
import SectionHeading from './SectionHeading'
import ProjectCard from './ProjectCard'
import ProjectModal from './ProjectModal'
import Reveal from './Reveal'

export default function Projects({ projects = [], sectionMeta, isAlt = true }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState(null)

  const title = sectionMeta?.title || 'Projects'
  const subtitle =
    sectionMeta?.description || 'Featured work, search, filter, and architecture details'

  const sorted = useMemo(
    () =>
      [...projects].sort((a, b) => {
        if (a.display_order !== undefined && b.display_order !== undefined && a.display_order !== b.display_order) {
          return a.display_order - b.display_order
        }
        return (b.year || 0) - (a.year || 0)
      }),
    [projects]
  )

  const featuredProjects = useMemo(() => sorted.filter((p) => p.featured), [sorted])

  // Dynamically derive filter pills from actual project categories
  const filters = useMemo(() => {
    const cats = new Set()
    sorted.forEach((p) => {
      ;(p.category || []).forEach((c) => cats.add(c))
    })
    const list = ['All']
    if (featuredProjects.length > 0) list.push('Featured')
    return [...list, ...Array.from(cats)]
  }, [sorted, featuredProjects.length])

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return sorted.filter((p) => {
      const matchFilter =
        filter === 'All' ||
        (filter === 'Featured' ? p.featured : (p.category || []).includes(filter))

      const matchSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.short_description?.toLowerCase().includes(q) ||
        p.detailed_description?.toLowerCase().includes(q) ||
        (p.technologies || []).some((t) => t.toLowerCase().includes(q)) ||
        (p.category || []).some((c) => c.toLowerCase().includes(q))

      return matchFilter && matchSearch
    })
  }, [sorted, search, filter])

  return (
    <section id="projects" className={`section ${isAlt ? 'section--alt' : ''}`}>
      <div className="container">
        <Reveal as="div" effect="fade-in">
          <SectionHeading label="PORTFOLIO" title={title} subtitle={subtitle} />
        </Reveal>

        {featuredProjects.length > 0 && filter === 'All' && !search && (
          <Reveal as="div" className="featured-spotlight" effect="fade-up">
            <div className="featured-spotlight-head">
              <span className="project-badge">Featured Highlights</span>
              <span className="muted" style={{ fontSize: '0.85rem' }}>
                {featuredProjects.length} highlighted project{featuredProjects.length > 1 ? 's' : ''}
              </span>
            </div>
            <div className="featured-pills">
              {featuredProjects.map((fp) => (
                <button
                  key={`spot-${fp.id}`}
                  type="button"
                  className="featured-pill-btn"
                  onClick={() => setSelected(fp)}
                >
                  <span>★ {fp.name}</span>
                  <small>{fp.year}</small>
                </button>
              ))}
            </div>
          </Reveal>
        )}

        <Reveal as="div" className="projects-toolbar" effect="slide-up">
          <input
            type="search"
            className="search-input"
            placeholder="Search by project name, technology, or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search projects"
          />
          <div className="filter-pills" role="group" aria-label="Filter projects">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                className={filter === f ? 'active' : ''}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </Reveal>

        {sorted.length > 0 && (
          <Reveal as="div" className="project-timeline-bar" effect="fade-up">
            {sorted.map((p, index) => (
              <button
                key={p.id}
                type="button"
                className={filtered.some((x) => x.id === p.id) ? '' : 'muted'}
                style={{ '--reveal-delay': `${index * 45}ms` }}
                onClick={() => {
                  const el = document.getElementById(`project-${p.id}`)
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
                  else setSelected(p)
                }}
                title={`${p.name} (${p.year})`}
              >
                <span className="tl-year">{p.year || '—'}</span>
                <span className="tl-dot" />
                <span className="tl-name">{p.name}</span>
              </button>
            ))}
          </Reveal>
        )}

        <div className="projects-grid">
          {filtered.map((project, index) => (
            <Reveal key={project.id} as="div" id={`project-${project.id}`} effect="fade-up" delay={index * 75}>
              <ProjectCard project={project} onOpen={setSelected} />
            </Reveal>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="card empty-state" style={{ marginTop: '1.5rem' }}>
            <p>
              {projects.length === 0
                ? 'No projects published yet.'
                : 'No projects match your search. Try another keyword or filter.'}
            </p>
            {(search || filter !== 'All') && (
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => {
                  setSearch('')
                  setFilter('All')
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </div>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  )
}
