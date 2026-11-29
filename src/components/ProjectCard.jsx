import { useState } from 'react'
import { getPlaceholderProjectImage, resolveAssetUrl } from '../utils/assets'

export default function ProjectCard({ project, onOpen, revealClassName = '' }) {
  const [imgFailed, setImgFailed] = useState(false)
  const thumbRaw = project.thumbnail_url || project.screenshots?.[0] || ''
  const thumbSrc = imgFailed
    ? getPlaceholderProjectImage()
    : resolveAssetUrl(thumbRaw, getPlaceholderProjectImage())

  const summary = project.short_description || project.description || ''

  return (
    <article className={`project-card ${project.featured ? 'project-card--featured' : ''} ${revealClassName}`.trim()}>
      <div className="project-card-media" onClick={() => onOpen(project)}>
        <img
          src={thumbSrc}
          alt={project.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
        />
      </div>

      <div className="project-card-top">
        <span className="project-year">{project.year || '—'}</span>
        {project.featured && <span className="project-badge">Featured</span>}
      </div>

      <h3>{project.name}</h3>
      <p className="project-desc">{summary}</p>

      {project.category?.length > 0 && (
        <div className="project-tags">
          {project.category.map((c) => (
            <span key={c} className="tag">
              {c}
            </span>
          ))}
        </div>
      )}

      {project.technologies?.length > 0 && (
        <div className="project-tech">
          {project.technologies.slice(0, 4).map((t) => (
            <span key={t}>{t}</span>
          ))}
          {project.technologies.length > 4 && (
            <span>+{project.technologies.length - 4}</span>
          )}
        </div>
      )}

      <div className="project-card-footer">
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => onOpen(project)}>
          View details →
        </button>
        <div className="project-card-quicklinks">
          {project.github_url && (
            <a href={project.github_url} target="_blank" rel="noreferrer" className="btn btn--outline btn--sm">
              Code
            </a>
          )}
          {project.demo_url && (
            <a href={project.demo_url} target="_blank" rel="noreferrer" className="btn btn--primary btn--sm">
              Demo
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
