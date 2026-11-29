import { supabase, isSupabaseConfigured } from './supabase'
import { DEFAULT_SECTIONS } from './sectionsConfig'
import {
  getFallbackAchievements,
  getFallbackCertifications,
  getFallbackEducation,
  getFallbackExperience,
  getFallbackProfile,
  getFallbackProjects,
  getFallbackSkillCategories,
  getFallbackSkills,
} from './api'

/**
 * Seeds the authenticated administrator's empty Supabase tables with the
 * existing real portfolio content from src/data/*.
 * Only populates tables that currently have 0 rows to prevent overwriting edits.
 */
export async function seedInitialPortfolioData() {
  if (!isSupabaseConfigured()) throw new Error('Supabase is not configured.')

  const { data: { user }, error: authErr } = await supabase.auth.getUser()
  if (authErr || !user) throw new Error('Please sign in first.')

  const userId = user.id
  const seeded = []

  // 1. Profile
  const { count: profileCount } = await supabase.from('profiles').select('id', { count: 'exact', head: true })
  if (!profileCount) {
    const p = getFallbackProfile()
    const { id: _id, ...rest } = p
    const { error } = await supabase.from('profiles').insert({
      ...rest,
      photo_url: '/images/profile.jpg',
      resume_url: '/resume.pdf',
      user_id: userId,
    })
    if (error) throw error
    seeded.push('profile')
  }

  // 2. Portfolio settings
  const { count: settingsCount } = await supabase.from('portfolio_settings').select('id', { count: 'exact', head: true })
  if (!settingsCount) {
    const { error } = await supabase.from('portfolio_settings').insert({
      user_id: userId,
      sections: DEFAULT_SECTIONS,
      chatbot_responses: [],
      site_title: 'Deep Majumdar | Portfolio',
      site_description:
        'Deep Majumdar — Java Full Stack Developer & Data Science portfolio. Projects, skills, experience, certifications, and contact.',
    })
    if (error) throw error
    seeded.push('portfolio_settings')
  }

  // 3. Projects
  const { count: projectsCount } = await supabase.from('projects').select('id', { count: 'exact', head: true })
  if (!projectsCount) {
    const rows = getFallbackProjects().map(({ id: _id, ...p }) => ({
      ...p,
      user_id: userId,
    }))
    const { error } = await supabase.from('projects').insert(rows)
    if (error) throw error
    seeded.push(`projects (${rows.length})`)
  }

  // 4. Certifications
  const { count: certsCount } = await supabase.from('certifications').select('id', { count: 'exact', head: true })
  if (!certsCount) {
    const rows = getFallbackCertifications().map(({ id: _id, ...c }) => ({
      ...c,
      user_id: userId,
    }))
    const { error } = await supabase.from('certifications').insert(rows)
    if (error) throw error
    seeded.push(`certifications (${rows.length})`)
  }

  // 5. Experience
  const { count: expCount } = await supabase.from('experience').select('id', { count: 'exact', head: true })
  if (!expCount) {
    const rows = getFallbackExperience().map(({ id: _id, ...e }) => ({
      ...e,
      user_id: userId,
    }))
    const { error } = await supabase.from('experience').insert(rows)
    if (error) throw error
    seeded.push(`experience (${rows.length})`)
  }

  // 6. Education
  const { count: eduCount } = await supabase.from('education').select('id', { count: 'exact', head: true })
  if (!eduCount) {
    const rows = getFallbackEducation().map(({ id: _id, ...e }) => ({
      ...e,
      user_id: userId,
    }))
    const { error } = await supabase.from('education').insert(rows)
    if (error) throw error
    seeded.push(`education (${rows.length})`)
  }

  // 7. Skill categories & skills
  const { count: catCount } = await supabase.from('skill_categories').select('id', { count: 'exact', head: true })
  if (!catCount) {
    const fallbackCats = getFallbackSkillCategories()
    const fallbackSkills = getFallbackSkills()

    for (const cat of fallbackCats) {
      const { data: insertedCat, error: catErr } = await supabase
        .from('skill_categories')
        .insert({ name: cat.name, display_order: cat.display_order, user_id: userId })
        .select()
        .single()
      if (catErr) throw catErr

      const catSkills = fallbackSkills
        .filter((s) => s.category_id === cat.id)
        .map((s) => ({
          name: s.name,
          proficiency: s.proficiency || 0,
          display_order: s.display_order,
          category_id: insertedCat.id,
          user_id: userId,
        }))

      if (catSkills.length > 0) {
        const { error: skillErr } = await supabase.from('skills').insert(catSkills)
        if (skillErr) throw skillErr
      }
    }
    seeded.push(`skills (${fallbackCats.length} categories)`)
  }

  // 8. Achievements
  const { count: achCount } = await supabase.from('achievements').select('id', { count: 'exact', head: true })
  if (!achCount) {
    const rows = getFallbackAchievements().map(({ id: _id, ...a }) => ({
      ...a,
      user_id: userId,
    }))
    const { error } = await supabase.from('achievements').insert(rows)
    if (error) throw error
    seeded.push(`achievements (${rows.length})`)
  }

  return seeded
}
