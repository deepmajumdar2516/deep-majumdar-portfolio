import { supabase, isSupabaseConfigured } from './supabase'
import { DEFAULT_SECTIONS } from './sectionsConfig'
import { safeDeleteStorageUrl, uploadStorageFile } from './storage'
import { isValidEmail, sanitizeText, slugify } from './validation'

// Fallback data imports for offline / pre-setup mode
import projectsJson from '../data/projects.json'
import educationJson from '../data/education.json'
import skillsJson from '../data/skills.json'
import certificationsJson from '../data/certifications.json'
import experienceJson from '../data/experience.json'
import internshipJson from '../data/internship.json'
import achievementsJson from '../data/achievements.json'
import { personal } from '../data/personal'

// ==========================================
// INTERNAL HELPERS
// ==========================================

async function requireAuthUserId() {
  if (!isSupabaseConfigured()) throw new Error('Supabase is not configured.')
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) throw new Error('Authentication required. Please log in again.')
  return user.id
}

async function fetchTable(table, options = {}) {
  if (!isSupabaseConfigured()) return null

  let query = supabase.from(table).select(options.select || '*')

  if (options.filters) {
    for (const [col, val] of Object.entries(options.filters)) {
      query = query.eq(col, val)
    }
  }

  if (options.order) {
    query = query.order(options.order.column, { ascending: options.order.ascending ?? true })
  }

  if (options.secondaryOrder) {
    query = query.order(options.secondaryOrder.column, {
      ascending: options.secondaryOrder.ascending ?? true,
    })
  }

  if (options.limit) {
    query = query.limit(options.limit)
  }

  const { data, error } = await query
  if (error) {
    console.error(`Error fetching ${table}:`, error)
    throw error
  }
  return data
}

async function insertUserRow(table, row) {
  const userId = await requireAuthUserId()
  const payload = { ...row, user_id: userId }
  const { data, error } = await supabase.from(table).insert(payload).select().single()
  if (error) throw error
  return data
}

async function updateRow(table, id, updates) {
  await requireAuthUserId()
  const { id: _id, user_id: _uid, created_at: _ca, updated_at: _ua, ...clean } = updates
  const { data, error } = await supabase.from(table).update(clean).eq('id', id).select().single()
  if (error) throw error
  return data
}

async function deleteRow(table, id) {
  await requireAuthUserId()
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw error
}

export async function reorderItems(table, orderedIds = []) {
  await requireAuthUserId()
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from(table).update({ display_order: index }).eq('id', id)
    )
  )
}

export async function safeCleanupUrls(urls = []) {
  const list = Array.isArray(urls) ? urls.filter(Boolean) : [urls].filter(Boolean)
  for (const url of list) {
    await safeDeleteStorageUrl(url)
  }
}

// ==========================================
// FALLBACK HELPERS (when DB has no config or empty initial setup)
// ==========================================

export function getFallbackProfile() {
  return {
    id: null,
    full_name: personal.name,
    title: personal.title,
    tagline: personal.tagline,
    intro: personal.intro,
    career_objective: personal.careerObjective,
    about_me: personal.intro,
    photo_url: personal.photo,
    resume_url: personal.resumePath,
    email: personal.contact.email.replace(/\s+/g, ''),
    phone: personal.contact.phone,
    location: personal.contact.location,
    linkedin_url: personal.contact.linkedin,
    github_url: personal.contact.github,
    github_username: personal.githubUsername,
    linkedin_username: personal.linkedinUsername,
    twitter_url: '',
    website_url: '',
    other_socials: [],
    interests: personal.interests,
    hero_content: {
      greeting: "Hello, I'm",
      primaryCtaLabel: 'Download Resume',
      secondaryCtaLabel: 'View Projects',
      availabilityBadge: 'Open to Software & Data Roles',
    },
  }
}

export function getFallbackProjects() {
  return projectsJson.map((p, i) => ({
    id: p.id,
    name: p.name,
    slug: p.id,
    short_description: p.description,
    detailed_description: p.description,
    problem_statement: p.problemSolved,
    solution: '',
    key_features: [],
    technologies: p.technologies || [],
    category: p.category || [],
    year: p.year,
    start_date: null,
    completion_date: null,
    github_url: p.github || '',
    demo_url: p.demo || '',
    report_url: p.report || '',
    screenshots: p.screenshots || [],
    thumbnail_url: p.screenshots?.[0] || '',
    featured: !!p.featured,
    published: true,
    display_order: i,
  }))
}

export function getFallbackCertifications() {
  return certificationsJson.map((c, i) => ({
    id: c.id,
    title: c.title,
    provider: c.provider,
    credential_id: c.credential,
    credential_url: '',
    issue_date: null,
    expiry_date: null,
    year: c.year,
    pdf_url: c.pdf || '',
    image_url: '',
    published: true,
    display_order: i,
  }))
}

export function getFallbackExperience() {
  const internshipEntry = {
    id: 'internship-1',
    company: internshipJson.company,
    position: internshipJson.role,
    employment_type: 'internship',
    project: internshipJson.project,
    location: internshipJson.location,
    year: internshipJson.duration,
    start_date: '2025-05-01',
    end_date: '2025-06-30',
    currently_working: false,
    description: internshipJson.responsibilities?.[0] || '',
    responsibilities: internshipJson.responsibilities || [],
    technologies: internshipJson.technologies || [],
    company_logo_url: '',
    certificate_url: internshipJson.certificate || '',
    supporting_docs: [],
    published: true,
    display_order: 0,
  }

  const expEntries = experienceJson.map((e, i) => ({
    id: `exp-${i + 1}`,
    company: e.subtitle,
    position: e.title,
    employment_type: 'job-simulation',
    project: '',
    location: 'Virtual / Remote',
    year: e.year,
    start_date: null,
    end_date: null,
    currently_working: false,
    description: e.description,
    responsibilities: [],
    technologies: [],
    company_logo_url: '',
    certificate_url: '',
    supporting_docs: [],
    published: true,
    display_order: i + 1,
  }))

  return [internshipEntry, ...expEntries]
}

export function getFallbackEducation() {
  return educationJson.map((e, i) => ({
    id: `edu-${i + 1}`,
    institution: e.institution.trim(),
    degree: e.degree,
    specialization: '',
    education_type: i === 0 ? 'university' : i === 1 ? 'college' : 'school',
    location: e.location,
    period: e.period,
    start_date: null,
    end_date: null,
    score: e.score.trim(),
    description: '',
    supporting_docs: [],
    published: true,
    display_order: i,
  }))
}

export function getFallbackSkillCategories() {
  return skillsJson.map((g, i) => ({
    id: `cat-${i + 1}`,
    name: g.category,
    display_order: i,
  }))
}

export function getFallbackSkills() {
  const result = []
  skillsJson.forEach((group, gi) => {
    group.items.forEach((item, ii) => {
      result.push({
        id: `skill-${gi + 1}-${ii + 1}`,
        category_id: `cat-${gi + 1}`,
        name: item.name,
        proficiency: item.proficiency || 0,
        display_order: ii,
      })
    })
  })
  return result
}

export function getFallbackAchievements() {
  return achievementsJson
    .filter((a) => !a.organization?.toLowerCase().includes('placeholder'))
    .map((a, i) => ({
      id: `ach-${i + 1}`,
      title: a.title,
      achievement_type: a.title.toLowerCase().includes('hackathon') ? 'hackathon' : 'competition',
      organization: a.organization,
      year: a.year,
      date: null,
      description: a.description,
      image_url: '',
      link: '',
      supporting_docs: [],
      published: true,
      display_order: i,
    }))
}

// ==========================================
// PROFILE
// ==========================================

export async function getProfile() {
  try {
    const data = await fetchTable('profiles', { limit: 1 })
    if (data && data.length > 0) return data[0]
  } catch {
    // fall back gracefully
  }
  return getFallbackProfile()
}

export async function upsertProfile(updates) {
  const userId = await requireAuthUserId()
  const existing = await fetchTable('profiles', { filters: { user_id: userId }, limit: 1 })
  const { id: _id, user_id: _uid, created_at: _ca, updated_at: _ua, ...clean } = updates

  if (existing && existing.length > 0) {
    return updateRow('profiles', existing[0].id, clean)
  }
  return insertUserRow('profiles', clean)
}

// ==========================================
// PROJECTS
// ==========================================

export async function getProjects(publishedOnly = true) {
  if (!isSupabaseConfigured()) return getFallbackProjects()
  const data = await fetchTable('projects', {
    ...(publishedOnly ? { filters: { published: true } } : {}),
    order: { column: 'display_order', ascending: true },
    secondaryOrder: { column: 'created_at', ascending: false },
  })
  if (publishedOnly && (!data || data.length === 0)) {
    // Check if DB actually has any projects at all (e.g., fresh unseeded DB)
    return []
  }
  return data || []
}

export async function getProject(id) {
  if (!isSupabaseConfigured()) {
    return getFallbackProjects().find((p) => p.id === id) || null
  }
  const { data, error } = await supabase.from('projects').select('*').eq('id', id).single()
  if (error) return null
  return data
}

export async function createProject(project) {
  const cleanSlug = slugify(project.slug || project.name) || `project-${Date.now()}`
  return insertUserRow('projects', { ...project, slug: cleanSlug })
}

export async function updateProject(id, updates) {
  const cleanSlug = updates.slug ? slugify(updates.slug) : undefined
  return updateRow('projects', id, cleanSlug ? { ...updates, slug: cleanSlug } : updates)
}

export async function deleteProject(id) {
  const existing = await getProject(id)
  await deleteRow('projects', id)
  if (existing) {
    await safeCleanupUrls([
      existing.thumbnail_url,
      existing.report_url,
      ...(existing.screenshots || []),
    ])
  }
}

export async function duplicateProject(id) {
  const original = await getProject(id)
  if (!original) throw new Error('Project not found')
  const { id: _id, user_id: _uid, created_at: _ca, updated_at: _ua, ...rest } = original
  return insertUserRow('projects', {
    ...rest,
    name: `${rest.name} (Copy)`,
    slug: `${rest.slug}-copy-${Date.now().toString().slice(-4)}`,
    published: false,
    featured: false,
  })
}

// ==========================================
// CERTIFICATIONS
// ==========================================

export async function getCertifications(publishedOnly = true) {
  if (!isSupabaseConfigured()) return getFallbackCertifications()
  const data = await fetchTable('certifications', {
    ...(publishedOnly ? { filters: { published: true } } : {}),
    order: { column: 'display_order', ascending: true },
  })
  return data || []
}

export async function createCertification(cert) {
  return insertUserRow('certifications', cert)
}

export async function updateCertification(id, updates) {
  return updateRow('certifications', id, updates)
}

export async function deleteCertification(id) {
  const { data: existing } = await supabase.from('certifications').select('*').eq('id', id).single()
  await deleteRow('certifications', id)
  if (existing) {
    await safeCleanupUrls([existing.pdf_url, existing.image_url])
  }
}

// ==========================================
// EXPERIENCE
// ==========================================

export async function getExperience(publishedOnly = true) {
  if (!isSupabaseConfigured()) return getFallbackExperience()
  const data = await fetchTable('experience', {
    ...(publishedOnly ? { filters: { published: true } } : {}),
    order: { column: 'display_order', ascending: true },
  })
  return data || []
}

export async function createExperience(exp) {
  return insertUserRow('experience', exp)
}

export async function updateExperience(id, updates) {
  return updateRow('experience', id, updates)
}

export async function deleteExperience(id) {
  const { data: existing } = await supabase.from('experience').select('*').eq('id', id).single()
  await deleteRow('experience', id)
  if (existing) {
    await safeCleanupUrls([
      existing.company_logo_url,
      existing.certificate_url,
      ...(existing.supporting_docs || []),
    ])
  }
}

// ==========================================
// EDUCATION
// ==========================================

export async function getEducation(publishedOnly = true) {
  if (!isSupabaseConfigured()) return getFallbackEducation()
  const data = await fetchTable('education', {
    ...(publishedOnly ? { filters: { published: true } } : {}),
    order: { column: 'display_order', ascending: true },
  })
  return data || []
}

export async function createEducation(edu) {
  return insertUserRow('education', edu)
}

export async function updateEducation(id, updates) {
  return updateRow('education', id, updates)
}

export async function deleteEducation(id) {
  const { data: existing } = await supabase.from('education').select('*').eq('id', id).single()
  await deleteRow('education', id)
  if (existing) {
    await safeCleanupUrls(existing.supporting_docs || [])
  }
}

// ==========================================
// SKILLS
// ==========================================

export async function getSkillCategories() {
  if (!isSupabaseConfigured()) return getFallbackSkillCategories()
  const data = await fetchTable('skill_categories', {
    order: { column: 'display_order', ascending: true },
  })
  return data || []
}

export async function getSkills() {
  if (!isSupabaseConfigured()) return getFallbackSkills()
  const data = await fetchTable('skills', {
    order: { column: 'display_order', ascending: true },
  })
  return data || []
}

export async function getSkillsGrouped() {
  const [categories, skills] = await Promise.all([getSkillCategories(), getSkills()])
  return categories.map((cat) => ({
    ...cat,
    items: skills
      .filter((s) => s.category_id === cat.id)
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)),
  }))
}

export async function createSkillCategory(cat) {
  return insertUserRow('skill_categories', cat)
}

export async function updateSkillCategory(id, updates) {
  return updateRow('skill_categories', id, updates)
}

export async function deleteSkillCategory(id) {
  return deleteRow('skill_categories', id)
}

export async function createSkill(skill) {
  return insertUserRow('skills', skill)
}

export async function updateSkill(id, updates) {
  return updateRow('skills', id, updates)
}

export async function deleteSkill(id) {
  return deleteRow('skills', id)
}

// ==========================================
// ACHIEVEMENTS
// ==========================================

export async function getAchievements(publishedOnly = true) {
  if (!isSupabaseConfigured()) return getFallbackAchievements()
  const data = await fetchTable('achievements', {
    ...(publishedOnly ? { filters: { published: true } } : {}),
    order: { column: 'display_order', ascending: true },
  })
  return data || []
}

export async function createAchievement(ach) {
  return insertUserRow('achievements', ach)
}

export async function updateAchievement(id, updates) {
  return updateRow('achievements', id, updates)
}

export async function deleteAchievement(id) {
  const { data: existing } = await supabase.from('achievements').select('*').eq('id', id).single()
  await deleteRow('achievements', id)
  if (existing) {
    await safeCleanupUrls([existing.image_url, ...(existing.supporting_docs || [])])
  }
}

// ==========================================
// RESEARCH
// ==========================================

export async function getResearch(publishedOnly = true) {
  if (!isSupabaseConfigured()) return []
  const data = await fetchTable('research', {
    ...(publishedOnly ? { filters: { published: true } } : {}),
    order: { column: 'display_order', ascending: true },
  })
  return data || []
}

export async function createResearch(paper) {
  return insertUserRow('research', paper)
}

export async function updateResearch(id, updates) {
  return updateRow('research', id, updates)
}

export async function deleteResearch(id) {
  const { data: existing } = await supabase.from('research').select('*').eq('id', id).single()
  await deleteRow('research', id)
  if (existing) {
    await safeCleanupUrls([existing.paper_url])
  }
}

// ==========================================
// BLOG POSTS
// ==========================================

export async function getBlogPosts(publishedOnly = true) {
  if (!isSupabaseConfigured()) return []
  const data = await fetchTable('blog_posts', {
    order: { column: 'created_at', ascending: false },
  })
  if (!data) return []
  if (!publishedOnly) return data

  const now = Date.now()
  return data.filter(
    (p) =>
      p.status === 'published' ||
      (p.status === 'scheduled' && p.scheduled_at && new Date(p.scheduled_at).getTime() <= now)
  )
}

export async function getBlogPost(slug) {
  if (!isSupabaseConfigured()) return null
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .single()
  if (error) return null
  return data
}

export async function createBlogPost(post) {
  const cleanSlug = slugify(post.slug || post.title) || `post-${Date.now()}`
  const published_at = post.status === 'published' ? post.published_at || new Date().toISOString() : post.published_at || null
  return insertUserRow('blog_posts', { ...post, slug: cleanSlug, published_at })
}

export async function updateBlogPost(id, updates) {
  const payload = { ...updates }
  if (payload.slug) payload.slug = slugify(payload.slug)
  if (payload.status === 'published' && !payload.published_at) {
    payload.published_at = new Date().toISOString()
  }
  return updateRow('blog_posts', id, payload)
}

export async function deleteBlogPost(id) {
  const { data: existing } = await supabase.from('blog_posts').select('*').eq('id', id).single()
  await deleteRow('blog_posts', id)
  if (existing) {
    await safeCleanupUrls([existing.cover_image_url])
  }
}

// ==========================================
// PORTFOLIO SETTINGS
// ==========================================

export function getDefaultSettings() {
  return {
    id: null,
    sections: DEFAULT_SECTIONS,
    chatbot_responses: [],
    site_title: 'Deep Majumdar | Portfolio',
    site_description:
      'Deep Majumdar — Java Full Stack Developer & Data Science portfolio. Projects, skills, experience, certifications, and contact.',
    og_image_url: '',
  }
}

export async function getPortfolioSettings() {
  if (!isSupabaseConfigured()) return getDefaultSettings()
  try {
    const data = await fetchTable('portfolio_settings', { limit: 1 })
    if (data && data.length > 0) {
      const row = data[0]
      return {
        ...getDefaultSettings(),
        ...row,
        sections: Array.isArray(row.sections) && row.sections.length > 0 ? row.sections : DEFAULT_SECTIONS,
      }
    }
  } catch {
    // fallback
  }
  return getDefaultSettings()
}

export async function upsertPortfolioSettings(updates) {
  const userId = await requireAuthUserId()
  const existing = await fetchTable('portfolio_settings', { filters: { user_id: userId }, limit: 1 })
  const { id: _id, user_id: _uid, created_at: _ca, updated_at: _ua, ...clean } = updates

  if (existing && existing.length > 0) {
    return updateRow('portfolio_settings', existing[0].id, clean)
  }
  return insertUserRow('portfolio_settings', clean)
}

// ==========================================
// CONTACT SUBMISSIONS
// ==========================================

export async function submitContactForm(submission) {
  if (!isSupabaseConfigured()) {
    throw new Error('Contact form backend is not configured yet. Please email directly.')
  }

  const name = sanitizeText(submission.name, 120)
  const email = sanitizeText(submission.email, 160)
  const subject = sanitizeText(submission.subject || '', 200)
  const message = sanitizeText(submission.message, 5000)

  if (!name) throw new Error('Please enter your name.')
  if (!isValidEmail(email)) throw new Error('Please enter a valid email address.')
  if (message.length < 5) throw new Error('Message must be at least 5 characters.')

  const { data, error } = await supabase
    .from('contact_submissions')
    .insert({ name, email, subject, message })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getContactSubmissions() {
  if (!isSupabaseConfigured()) return []
  return fetchTable('contact_submissions', {
    order: { column: 'created_at', ascending: false },
  })
}

export async function markContactSubmissionRead(id, read = true) {
  await requireAuthUserId()
  const { data, error } = await supabase
    .from('contact_submissions')
    .update({ read })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteContactSubmission(id) {
  await deleteRow('contact_submissions', id)
}

// ==========================================
// ANALYTICS
// ==========================================

export async function logPageView(page = '/') {
  if (!isSupabaseConfigured()) return
  try {
    const key = `portfolio-viewed:${page}`
    if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(key)) {
      return
    }
    await supabase.from('analytics').insert({
      page: sanitizeText(page, 255) || '/',
      referrer: sanitizeText(document.referrer || '', 500),
      user_agent: sanitizeText(navigator.userAgent || '', 500),
    })
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(key, '1')
    }
  } catch {
    // Silent fail for analytics
  }
}

export async function getPublicVisitorCount() {
  if (!isSupabaseConfigured()) return null
  try {
    const { data, error } = await supabase.rpc('get_visitor_count')
    if (error) return null
    return typeof data === 'number' ? data : Number(data || 0)
  } catch {
    return null
  }
}

export async function getAnalyticsSummary() {
  if (!isSupabaseConfigured()) return { total: 0, today: 0, thisWeek: 0, thisMonth: 0 }

  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
  const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const [totalRes, todayRes, weekRes, monthRes] = await Promise.all([
    supabase.from('analytics').select('id', { count: 'exact', head: true }),
    supabase.from('analytics').select('id', { count: 'exact', head: true }).gte('created_at', todayStart),
    supabase.from('analytics').select('id', { count: 'exact', head: true }).gte('created_at', weekStart),
    supabase.from('analytics').select('id', { count: 'exact', head: true }).gte('created_at', monthStart),
  ])

  return {
    total: totalRes.count || 0,
    today: todayRes.count || 0,
    thisWeek: weekRes.count || 0,
    thisMonth: monthRes.count || 0,
  }
}

// ==========================================
// FILE UPLOAD WRAPPER
// ==========================================

export async function uploadFile(file, folder = 'uploads', options = {}) {
  const result = await uploadStorageFile(file, folder, options)
  return result.url
}

// ==========================================
// DASHBOARD STATS & RECENT ACTIVITY
// ==========================================

export async function getDashboardStats() {
  if (!isSupabaseConfigured()) {
    return {
      projects: projectsJson.length,
      certifications: certificationsJson.length,
      experience: experienceJson.length + 1,
      achievements: getFallbackAchievements().length,
      blog: 0,
      research: 0,
      education: educationJson.length,
      skills: getFallbackSkills().length,
      unreadMessages: 0,
      visitors: 0,
    }
  }

  const [projects, certs, exp, achievements, blog, research, edu, skills, messages, analytics] = await Promise.all([
    supabase.from('projects').select('id', { count: 'exact', head: true }),
    supabase.from('certifications').select('id', { count: 'exact', head: true }),
    supabase.from('experience').select('id', { count: 'exact', head: true }),
    supabase.from('achievements').select('id', { count: 'exact', head: true }),
    supabase.from('blog_posts').select('id', { count: 'exact', head: true }),
    supabase.from('research').select('id', { count: 'exact', head: true }),
    supabase.from('education').select('id', { count: 'exact', head: true }),
    supabase.from('skills').select('id', { count: 'exact', head: true }),
    supabase.from('contact_submissions').select('id', { count: 'exact', head: true }).eq('read', false),
    supabase.from('analytics').select('id', { count: 'exact', head: true }),
  ])

  return {
    projects: projects.count || 0,
    certifications: certs.count || 0,
    experience: exp.count || 0,
    achievements: achievements.count || 0,
    blog: blog.count || 0,
    research: research.count || 0,
    education: edu.count || 0,
    skills: skills.count || 0,
    unreadMessages: messages.count || 0,
    visitors: analytics.count || 0,
  }
}

export async function getRecentActivity() {
  if (!isSupabaseConfigured()) return { recentlyAdded: [], recentlyUpdated: [] }

  const tables = [
    { name: 'projects', titleField: 'name', route: '/admin/projects', label: 'Project' },
    { name: 'certifications', titleField: 'title', route: '/admin/certifications', label: 'Certification' },
    { name: 'experience', titleField: 'position', fallbackField: 'company', route: '/admin/experience', label: 'Experience' },
    { name: 'education', titleField: 'degree', fallbackField: 'institution', route: '/admin/education', label: 'Education' },
    { name: 'achievements', titleField: 'title', route: '/admin/achievements', label: 'Achievement' },
    { name: 'research', titleField: 'title', route: '/admin/research', label: 'Research' },
    { name: 'blog_posts', titleField: 'title', route: '/admin/blog', label: 'Blog Post' },
  ]

  const allItems = []
  await Promise.all(
    tables.map(async (t) => {
      const selectCols = ['id', t.titleField, t.fallbackField, 'created_at', 'updated_at']
        .filter(Boolean)
        .join(', ')
      const { data } = await supabase
        .from(t.name)
        .select(selectCols)
        .order('updated_at', { ascending: false })
        .limit(5)

      if (data) {
        data.forEach((row) => {
          allItems.push({
            id: row.id,
            type: t.label,
            route: t.route,
            title: row[t.titleField] || row[t.fallbackField] || 'Untitled',
            created_at: row.created_at,
            updated_at: row.updated_at,
          })
        })
      }
    })
  )

  const recentlyAdded = [...allItems]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 6)

  const recentlyUpdated = [...allItems]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 6)

  return { recentlyAdded, recentlyUpdated }
}

// ==========================================
// PUBLIC PORTFOLIO AGGREGATOR
// ==========================================

export async function getAllPublicPortfolioData() {
  if (!isSupabaseConfigured()) {
    return {
      source: 'local',
      profile: getFallbackProfile(),
      settings: getDefaultSettings(),
      projects: getFallbackProjects(),
      certifications: getFallbackCertifications(),
      experience: getFallbackExperience(),
      education: getFallbackEducation(),
      skillCategories: getFallbackSkillCategories(),
      skills: getFallbackSkills(),
      achievements: getFallbackAchievements(),
      research: [],
      blogPosts: [],
    }
  }

  const [
    profileRows,
    settings,
    projects,
    certifications,
    experience,
    education,
    skillCategories,
    skills,
    achievements,
    research,
    blogPosts,
  ] = await Promise.all([
    fetchTable('profiles', { limit: 1 }).catch(() => []),
    getPortfolioSettings(),
    getProjects(true).catch(() => []),
    getCertifications(true).catch(() => []),
    getExperience(true).catch(() => []),
    getEducation(true).catch(() => []),
    getSkillCategories().catch(() => []),
    getSkills().catch(() => []),
    getAchievements(true).catch(() => []),
    getResearch(true).catch(() => []),
    getBlogPosts(true).catch(() => []),
  ])

  const profile = profileRows && profileRows.length > 0 ? profileRows[0] : getFallbackProfile()

  return {
    source: 'supabase',
    profile,
    settings,
    projects,
    certifications,
    experience,
    education,
    skillCategories,
    skills,
    achievements,
    research,
    blogPosts,
  }
}
