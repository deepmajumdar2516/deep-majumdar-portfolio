import { useState } from 'react'
import SectionHeading from './SectionHeading'
import Reveal from './Reveal'
import { useTheme } from '../hooks/useTheme'

export default function GitHubStats({ profile, sectionMeta, isAlt = true }) {
  const { isDark } = useTheme()
  const [failedCards, setFailedCards] = useState({})

  const user = profile?.github_username || 'deepmajumdar2516'
  const githubUrl = profile?.github_url || `https://github.com/${user}`
  const title = sectionMeta?.title || 'GitHub Stats'
  const subtitle = sectionMeta?.description || `Live open-source metrics (@${user})`

  // Exact locked palette colors for dark vs light theme
  const accentHex = isDark ? 'F59E0B' : 'D97706'
  const accent2Hex = isDark ? 'FFB347' : 'F59E0B'
  const textHex = isDark ? 'FFFFFF' : '0A0A0A'
  const mutedHex = isDark ? 'B3B3B3' : '666666'

  const statsUrl = `https://github-readme-stats.vercel.app/api?username=${encodeURIComponent(user)}&show_icons=true&hide_border=true&bg_color=00000000&title_color=${accentHex}&icon_color=${accentHex}&text_color=${textHex}&ring_color=${accentHex}`
  const streakUrl = `https://github-readme-streak-stats.herokuapp.com/?user=${encodeURIComponent(user)}&hide_border=true&background=00000000&ring=${accentHex}&fire=${accentHex}&currStreakNum=${accentHex}&sideNums=${textHex}&currStreakLabel=${accent2Hex}&sideLabels=${mutedHex}&dates=${mutedHex}`
  const langsUrl = `https://github-readme-stats.vercel.app/api/top-langs/?username=${encodeURIComponent(user)}&layout=compact&hide_border=true&bg_color=00000000&title_color=${accentHex}&text_color=${textHex}`

  const markFailed = (key) => setFailedCards((prev) => ({ ...prev, [key]: true }))

  return (
    <section id="github-stats" className={`section ${isAlt ? 'section--alt' : ''}`}>
      <div className="container">
        <Reveal as="div" effect="fade-in">
          <SectionHeading label="OPEN SOURCE" title={title} subtitle={subtitle} />
        </Reveal>

        <div className="github-stats-grid">
          <Reveal as="a" href={githubUrl} target="_blank" rel="noreferrer" className="github-stat-card card" effect="fade-up">
            {failedCards.stats ? (
              <div className="github-fallback">
                <strong>GitHub Profile Overview</strong>
                <span className="muted">View @{user} repositories on GitHub ↗</span>
              </div>
            ) : (
              <img
                key={`stats-${isDark}`}
                src={statsUrl}
                alt={`GitHub profile statistics for ${user}`}
                loading="lazy"
                onError={() => markFailed('stats')}
              />
            )}
          </Reveal>

          <Reveal as="a" href={githubUrl} target="_blank" rel="noreferrer" className="github-stat-card card" effect="fade-up" delay={90}>
            {failedCards.streak ? (
              <div className="github-fallback">
                <strong>Contribution Streak</strong>
                <span className="muted">View @{user} activity on GitHub ↗</span>
              </div>
            ) : (
              <img
                key={`streak-${isDark}`}
                src={streakUrl}
                alt={`GitHub contribution streak for ${user}`}
                loading="lazy"
                onError={() => markFailed('streak')}
              />
            )}
          </Reveal>

          <Reveal as="a" href={githubUrl} target="_blank" rel="noreferrer" className="github-stat-card card github-stat-card--wide" effect="fade-up" delay={180}>
            {failedCards.langs ? (
              <div className="github-fallback">
                <strong>Most Used Languages</strong>
                <span className="muted">Explore @{user} source code on GitHub ↗</span>
              </div>
            ) : (
              <img
                key={`langs-${isDark}`}
                src={langsUrl}
                alt={`Top programming languages on GitHub for ${user}`}
                loading="lazy"
                onError={() => markFailed('langs')}
              />
            )}
          </Reveal>
        </div>

        <p className="github-note">
          <a href={githubUrl} target="_blank" rel="noreferrer" className="btn btn--outline btn--sm">
            Explore @{user} on GitHub ↗
          </a>
        </p>
      </div>
    </section>
  )
}
