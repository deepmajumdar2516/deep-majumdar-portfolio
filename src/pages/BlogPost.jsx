import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getBlogPost, getProfile, logPageView } from '../lib/api'
import { calculateReadTime } from '../lib/validation'
import { resolveAssetUrl } from '../utils/assets'
import { updateDocumentSEO } from '../utils/seo'
import { useTheme } from '../hooks/useTheme'
import ThemeToggle from '../components/ThemeToggle'

export default function BlogPost() {
  const { slug } = useParams()
  const { isDark, toggleTheme } = useTheme()
  const [post, setPost] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    window.scrollTo(0, 0)

    async function load() {
      setLoading(true)
      const [foundPost, prof] = await Promise.all([
        getBlogPost(slug),
        getProfile().catch(() => null),
      ])
      if (!active) return
      setPost(foundPost)
      setProfile(prof)
      setLoading(false)

      if (foundPost) {
        logPageView(`/blog/${slug}`)
        updateDocumentSEO({
          title: `${foundPost.title} | ${prof?.full_name || 'Deep Majumdar'}`,
          description: foundPost.excerpt || foundPost.title,
          image: foundPost.cover_image_url || prof?.photo_url,
          type: 'article',
        })
      }
    }

    load()
    return () => {
      active = false
    }
  }, [slug])

  return (
    <div className="blog-article-page">
      <header className="navbar">
        <div className="navbar-inner container" style={{ justifyContent: 'space-between' }}>
          <Link to="/" className="navbar-brand" style={{ textDecoration: 'none' }}>
            <span className="brand-mark">DM</span>
            <span className="brand-text">{profile?.full_name || 'Deep Majumdar'}</span>
          </Link>
          <div className="navbar-actions">
            <Link to="/#blog" className="btn btn--outline btn--sm">
              ← Back to Portfolio
            </Link>
            <ThemeToggle isDark={isDark} onToggle={toggleTheme} />
          </div>
        </div>
      </header>

      <main className="container blog-article-container">
        {loading ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
            Loading article...
          </div>
        ) : !post ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
            <h1>Article Not Found</h1>
            <p className="muted">
              This article may have been moved, unpublished, or the link is incorrect.
            </p>
            <Link to="/" className="btn btn--primary" style={{ marginTop: '1rem' }}>
              Return Home
            </Link>
          </div>
        ) : (
          <article className="card blog-article-card">
            <div className="blog-article-meta">
              {post.category && <span className="project-badge">{post.category}</span>}
              <time dateTime={post.published_at || post.created_at}>
                {new Date(post.published_at || post.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </time>
              <span>· {post.read_time || calculateReadTime(post.content)}</span>
            </div>

            <h1 className="blog-article-title">{post.title}</h1>
            {post.excerpt && <p className="blog-article-excerpt">{post.excerpt}</p>}

            {post.cover_image_url && (
              <div className="blog-article-cover">
                <img
                  src={resolveAssetUrl(post.cover_image_url)}
                  alt={post.title}
                  loading="lazy"
                />
              </div>
            )}

            <div className="blog-article-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content || ''}</ReactMarkdown>
            </div>

            {post.tags?.length > 0 && (
              <div className="blog-meta" style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
                {post.tags.map((tag) => (
                  <span key={tag} className="tag">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div style={{ marginTop: '2rem' }}>
              <Link to="/" className="btn btn--outline">
                ← Back to Portfolio
              </Link>
            </div>
          </article>
        )}
      </main>
    </div>
  )
}
