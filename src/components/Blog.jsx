import { Link } from 'react-router-dom'
import SectionHeading from './SectionHeading'
import Reveal from './Reveal'
import { calculateReadTime } from '../lib/validation'
import { resolveAssetUrl } from '../utils/assets'

export default function Blog({ posts = [], sectionMeta, isAlt = true }) {
  const title = sectionMeta?.title || 'Blog & Articles'
  const subtitle = sectionMeta?.description || 'Technical writing, guides, and engineering notes'

  return (
    <section id="blog" className={`section ${isAlt ? 'section--alt' : ''}`}>
      <div className="container">
        <Reveal as="div" effect="fade-in">
          <SectionHeading label="WRITING" title={title} subtitle={subtitle} />
        </Reveal>

        {posts.length === 0 ? (
          <div className="card empty-state">No articles published yet.</div>
        ) : (
          <div className="blog-grid">
            {posts.map((post, index) => {
              const dateVal = post.published_at || post.created_at
              const coverUrl = resolveAssetUrl(post.cover_image_url)

              return (
                <Reveal
                  key={post.id || post.slug}
                  as="article"
                  className="blog-card card"
                  effect="slide-up"
                  delay={index * 70}
                >
                  {coverUrl && (
                    <Link to={`/blog/${post.slug}`} className="blog-card-cover">
                      <img src={coverUrl} alt={post.title} loading="lazy" />
                    </Link>
                  )}

                  <div className="blog-card-header">
                    {post.category && <span className="project-badge">{post.category}</span>}
                    {dateVal && (
                      <time dateTime={dateVal}>
                        {new Date(dateVal).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </time>
                    )}
                  </div>

                  <h3>
                    <Link to={`/blog/${post.slug}`} className="blog-card-title-link">
                      {post.title}
                    </Link>
                  </h3>

                  {post.excerpt && <p style={{ flex: 1 }}>{post.excerpt}</p>}

                  <div className="blog-meta">
                    <span>{post.read_time || calculateReadTime(post.content)}</span>
                    {(post.tags || []).map((t) => (
                      <span key={t} className="tag">
                        {t}
                      </span>
                    ))}
                  </div>

                  <Link to={`/blog/${post.slug}`} className="btn btn--ghost btn--sm">
                    Read article →
                  </Link>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
