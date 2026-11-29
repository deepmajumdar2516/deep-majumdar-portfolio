import { useEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Education from './components/Education'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Internship from './components/Internship'
import Certifications from './components/Certifications'
import Achievements from './components/Achievements'
import Research from './components/Research'
import Blog from './components/Blog'
import GitHubStats from './components/GitHubStats'
import ResumeSection from './components/ResumeSection'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Chatbot from './components/Chatbot'
import { useTheme } from './hooks/useTheme'
import { useScrollSpy } from './hooks/useScrollSpy'
import { usePortfolioData } from './hooks/usePortfolioData'
import { DEFAULT_SECTIONS } from './lib/sectionsConfig'
import { updateDocumentSEO } from './utils/seo'

export default function App() {
  const { isDark, toggleTheme } = useTheme()
  const { data, loading, error, refresh } = usePortfolioData()
  const location = useLocation()

  // Normalize ordered sections from settings
  const orderedSections = useMemo(() => {
    const raw = data?.settings?.sections
    const baseList = Array.isArray(raw) && raw.length > 0 ? raw : DEFAULT_SECTIONS
    const merged = [...baseList]
    for (const def of DEFAULT_SECTIONS) {
      if (!merged.some((s) => s.id === def.id)) {
        merged.push(def)
      }
    }
    return merged
      .filter((s) => s.enabled !== false)
      .filter((s) => {
        // Only show Research & Blog on public portfolio when there is published content
        if (s.id === 'research') return (data?.research?.length || 0) > 0
        if (s.id === 'blog') return (data?.blogPosts?.length || 0) > 0
        return true
      })
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  }, [data])

  const sectionIds = useMemo(() => orderedSections.map((s) => s.id), [orderedSections])
  const navItems = useMemo(
    () => orderedSections.map((s) => ({ id: s.id, label: s.label || s.title })),
    [orderedSections]
  )
  const activeSection = useScrollSpy(sectionIds)

  // Dynamic SEO & Schema.org Person structured data
  useEffect(() => {
    if (!data?.profile) return
    const p = data.profile
    const s = data.settings || {}
    updateDocumentSEO({
      title: s.site_title || `${p.full_name} | Portfolio`,
      description: s.site_description || p.intro,
      image: s.og_image_url || p.photo_url,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: p.full_name,
        jobTitle: p.title || p.tagline,
        description: p.intro,
        email: p.email ? `mailto:${p.email}` : undefined,
        url: window.location.origin + import.meta.env.BASE_URL,
        sameAs: [p.github_url, p.linkedin_url, p.twitter_url, p.website_url].filter(Boolean),
      },
    })
  }, [data])

  // Support scrolling to #hash when navigating back from /blog/:slug
  useEffect(() => {
    if (!loading && location.hash) {
      const targetId = location.hash.replace('#', '')
      setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' })
      }, 80)
    }
  }, [loading, location.hash])

  if (loading && !data) {
    return (
      <div className="portfolio-loading">
        <div className="brand-mark">DM</div>
        <p className="muted">Loading portfolio...</p>
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="portfolio-loading">
        <h2>Unable to load portfolio</h2>
        <p className="muted">{error}</p>
        <button type="button" className="btn btn--primary" onClick={refresh}>
          Try Again
        </button>
      </div>
    )
  }

  const profile = data?.profile || {}

  const renderSection = (sec, index) => {
    // Alternate background cleanly starting from index > 0
    const isAlt = index % 2 === 0 && sec.id !== 'home'

    switch (sec.id) {
      case 'home':
        return <Hero key={sec.id} profile={profile} />
      case 'about':
        return (
          <About
            key={sec.id}
            profile={profile}
            experience={data?.experience || []}
            sectionMeta={sec}
            isAlt={isAlt}
          />
        )
      case 'education':
        return (
          <Education
            key={sec.id}
            education={data?.education || []}
            sectionMeta={sec}
            isAlt={isAlt}
          />
        )
      case 'skills':
        return (
          <Skills
            key={sec.id}
            skillCategories={data?.skillCategories || []}
            skills={data?.skills || []}
            sectionMeta={sec}
            isAlt={isAlt}
          />
        )
      case 'projects':
        return (
          <Projects
            key={sec.id}
            projects={data?.projects || []}
            sectionMeta={sec}
            isAlt={isAlt}
          />
        )
      case 'internship':
        return (
          <Internship
            key={sec.id}
            experience={data?.experience || []}
            sectionMeta={sec}
            isAlt={isAlt}
          />
        )
      case 'certifications':
        return (
          <Certifications
            key={sec.id}
            certifications={data?.certifications || []}
            sectionMeta={sec}
            isAlt={isAlt}
          />
        )
      case 'achievements':
        return (
          <Achievements
            key={sec.id}
            achievements={data?.achievements || []}
            sectionMeta={sec}
            isAlt={isAlt}
          />
        )
      case 'research':
        return (
          <Research
            key={sec.id}
            research={data?.research || []}
            sectionMeta={sec}
            isAlt={isAlt}
          />
        )
      case 'blog':
        return (
          <Blog
            key={sec.id}
            posts={data?.blogPosts || []}
            sectionMeta={sec}
            isAlt={isAlt}
          />
        )
      case 'github-stats':
        return (
          <GitHubStats
            key={sec.id}
            profile={profile}
            sectionMeta={sec}
            isAlt={isAlt}
          />
        )
      case 'resume':
        return (
          <ResumeSection
            key={sec.id}
            profile={profile}
            sectionMeta={sec}
            isAlt={isAlt}
          />
        )
      case 'contact':
        return (
          <Contact
            key={sec.id}
            profile={profile}
            sectionMeta={sec}
            isAlt={isAlt}
          />
        )
      default:
        return null
    }
  }

  return (
    <>
      <a href="#home" className="skip-link">
        Skip to content
      </a>
      <Navbar
        navItems={navItems}
        brandName={profile.full_name || 'Deep Majumdar'}
        activeSection={activeSection}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
      <main id="main-content">{orderedSections.map((sec, idx) => renderSection(sec, idx))}</main>
      <Footer profile={profile} />
      <Chatbot
        portfolioData={data}
        customRules={data?.settings?.chatbot_responses || []}
      />
    </>
  )
}
