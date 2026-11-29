export function getChatbotReply(input, portfolioData = null, customRules = []) {
  const text = (input || '').toLowerCase().trim()
  if (!text) return "Type a question about Deep's work, skills, or how to get in touch."

  // 1. Check custom admin-configured FAQ rules first
  if (Array.isArray(customRules)) {
    for (const rule of customRules) {
      const keywords = Array.isArray(rule.keywords)
        ? rule.keywords
        : String(rule.keywords || '')
            .split(',')
            .map((k) => k.trim().toLowerCase())
            .filter(Boolean)
      if (keywords.length && keywords.some((k) => text.includes(k.toLowerCase()))) {
        return rule.reply
      }
    }
  }

  const profile = portfolioData?.profile || {}
  const projects = portfolioData?.projects || []
  const skillCategories = portfolioData?.skillCategories || []
  const skills = portfolioData?.skills || []
  const experience = portfolioData?.experience || []
  const education = portfolioData?.education || []
  const certifications = portfolioData?.certifications || []
  const achievements = portfolioData?.achievements || []
  const research = portfolioData?.research || []
  const blogPosts = portfolioData?.blogPosts || []

  const fullName = profile.full_name || 'Deep Majumdar'
  const firstName = fullName.split(' ')[0] || 'Deep'

  // Greetings
  if (['hello', 'hi', 'hey', 'namaste', 'good morning', 'good afternoon', 'good evening'].some((k) => text.includes(k))) {
    return `Hello! I'm ${firstName}'s portfolio assistant. Ask me about projects, technical skills, experience, education, certifications, or how to get in touch.`
  }

  // Projects (dynamic count & real names)
  if (['project', 'projects', 'portfolio', 'built', 'work'].some((k) => text.includes(k))) {
    if (!projects.length) {
      return `${firstName} hasn't published projects yet — check back soon!`
    }
    const featured = projects.filter((p) => p.featured).map((p) => p.name)
    const sample = (featured.length ? featured : projects.slice(0, 3).map((p) => p.name)).join(', ')
    return `${firstName} currently has ${projects.length} published project${projects.length === 1 ? '' : 's'}, including ${sample}. Scroll to the Projects section to search, filter by category, or inspect architecture details.`
  }

  // Skills (dynamic from DB)
  if (['skill', 'skills', 'stack', 'tech', 'java', 'python', 'react', 'tensorflow', 'spring'].some((k) => text.includes(k))) {
    if (skillCategories.length && skills.length) {
      const summary = skillCategories
        .slice(0, 4)
        .map((cat) => {
          const catItems = skills
            .filter((s) => s.category_id === cat.id)
            .slice(0, 4)
            .map((s) => s.name)
            .join(', ')
          return catItems ? `${cat.name} (${catItems})` : cat.name
        })
        .join('; ')
      return `${firstName}'s skills span ${summary}. See the Skills section for the complete breakdown.`
    }
    return `See the Skills section for ${firstName}'s full technical stack across Full Stack Development, Databases, and Data Science.`
  }

  // Experience & Internship (dynamic)
  if (['intern', 'internship', 'experience', 'job', 'simulation', 'company', 'parknsecure'].some((k) => text.includes(k))) {
    if (!experience.length) {
      return `Check the Experience section for ${firstName}'s industry internships and simulations.`
    }
    const latest = experience[0]
    const othersCount = experience.length - 1
    return `${firstName} worked as ${latest.position || 'Intern'} at ${latest.company}${latest.project ? ` (${latest.project})` : ''}${othersCount > 0 ? `, alongside ${othersCount} additional experience/simulation entries` : ''}. Scroll to Experience & Internships for full responsibilities and tech used.`
  }

  // Education (dynamic)
  if (['education', 'degree', 'gitam', 'college', 'university', 'cgpa', 'school'].some((k) => text.includes(k))) {
    if (!education.length) {
      return `See the Education section for ${firstName}'s academic qualifications.`
    }
    const top = education[0]
    return `${top.degree} at ${top.institution}${top.period ? ` (${top.period})` : ''}${top.score ? ` — ${top.score}` : ''}. Full academic records are in the Education section.`
  }

  // Certifications (dynamic)
  if (['certification', 'certifications', 'certificate', 'aws', 'google', 'tcs'].some((k) => text.includes(k))) {
    if (!certifications.length) {
      return `Check the Certifications section for verified credentials.`
    }
    const providers = [...new Set(certifications.map((c) => c.provider).filter(Boolean))].join(', ')
    return `${firstName} holds ${certifications.length} certifications from ${providers}. Each card includes credential details and downloadable/verifiable certificates.`
  }

  // Achievements (dynamic)
  if (['achievement', 'achievements', 'award', 'hackathon', 'trilytics', 'vida', 'competition'].some((k) => text.includes(k))) {
    if (!achievements.length) {
      return `Check the Achievements section for hackathon and competition highlights.`
    }
    const titles = achievements.slice(0, 3).map((a) => a.title).join(', ')
    return `Highlights include ${titles}. View all ${achievements.length} achievements in the Achievements section.`
  }

  // Research
  if (['research', 'paper', 'publication', 'journal'].some((k) => text.includes(k))) {
    if (!research.length) {
      return `There are no published research papers listed at the moment.`
    }
    return `${firstName} has ${research.length} research entry/entries listed in the Research & Publications section.`
  }

  // Blog
  if (['blog', 'article', 'post', 'writing'].some((k) => text.includes(k))) {
    if (!blogPosts.length) {
      return `No blog articles are published yet — check back soon!`
    }
    return `There are ${blogPosts.length} published article${blogPosts.length === 1 ? '' : 's'} in the Blog section: ${blogPosts.slice(0, 2).map((b) => b.title).join(', ')}.`
  }

  // Resume
  if (['resume', 'cv', 'download'].some((k) => text.includes(k))) {
    return `You can preview or download ${firstName}'s latest Resume PDF directly from the Hero section or the Resume section.`
  }

  // GitHub
  if (['github', 'stats', 'repo', 'contribution'].some((k) => text.includes(k))) {
    return `${firstName}'s GitHub profile (@${profile.github_username || 'deepmajumdar2516'}) and live stats are displayed in the GitHub Stats section.`
  }

  // Contact (dynamic)
  if (['contact', 'email', 'phone', 'linkedin', 'reach', 'hire', 'message'].some((k) => text.includes(k))) {
    const emailStr = profile.email ? `Email: ${profile.email}` : ''
    const locStr = profile.location ? `Location: ${profile.location}` : ''
    return `You can connect with ${firstName} via the Contact section form or direct links (${[emailStr, locStr].filter(Boolean).join(' · ')}).`
  }

  // Theme
  if (['dark', 'light', 'theme', 'mode'].some((k) => text.includes(k))) {
    return 'You can switch between dark and light themes anytime using the moon/sun toggle button in the top navigation bar.'
  }

  return `I didn't catch that. Try asking about ${firstName}'s projects, skills, experience, education, certifications, resume, or contact details.`
}
