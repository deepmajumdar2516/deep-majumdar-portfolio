import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

import {
  slugify,
  isValidEmail,
  isValidUrl,
  sanitizeUrl,
  sanitizeText,
  calculateReadTime,
  formatDateRange,
} from '../src/lib/validation.js'
import { getChatbotReply } from '../src/utils/chatbotResponses.js'

const ROOT = path.resolve(import.meta.dirname, '..')

test('validation helpers validate emails, URLs, slugs, and sanitize unsafe schemes', () => {
  assert.equal(slugify('AI Spend Analyzer 2025!'), 'ai-spend-analyzer-2025')
  assert.equal(isValidEmail('deepmajumdar2516@gmail.com'), true)
  assert.equal(isValidEmail('deepmajumdar2516\n@gmail.com'), false)
  assert.equal(isValidEmail('not-an-email'), false)

  assert.equal(isValidUrl('https://github.com/deepmajumdar2516'), true)
  assert.equal(isValidUrl('javascript:alert(1)'), false)
  assert.equal(sanitizeUrl('javascript:alert(1)'), '')
  assert.equal(sanitizeUrl('https://example.com'), 'https://example.com')

  assert.equal(sanitizeText('  hello\0world  ', 20), 'helloworld')
  assert.equal(calculateReadTime('word '.repeat(400)), '2 min read')
  assert.ok(formatDateRange('2025-05-01', null, true).includes('Present'))
})

test('JSON data integrity: no placeholder entries or broken email newline', () => {
  const personalJs = fs.readFileSync(path.join(ROOT, 'src/data/personal.js'), 'utf8')
  assert.equal(personalJs.includes('\\n@gmail.com'), false)
  assert.equal(personalJs.includes('deepmajumdar2516@gmail.com'), true)

  const achievements = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/achievements.json'), 'utf8'))
  assert.equal(achievements.length, 3)
  assert.equal(achievements.some((a) => JSON.stringify(a).toLowerCase().includes('placeholder')), false)

  const research = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/research.json'), 'utf8'))
  assert.deepEqual(research, [])

  const blog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/blog.json'), 'utf8'))
  assert.deepEqual(blog, [])

  const skills = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/skills.json'), 'utf8'))
  const allSkillNames = skills.flatMap((g) => g.items.map((i) => i.name))
  assert.equal(new Set(allSkillNames).size, allSkillNames.length, 'Skills should not have duplicates')
})

test('chatbot responds dynamically from portfolio data and custom FAQ rules', () => {
  const mockPortfolio = {
    profile: {
      full_name: 'Deep Majumdar',
      email: 'deepmajumdar2516@gmail.com',
      location: 'Bengaluru, Karnataka, India',
      github_username: 'deepmajumdar2516',
    },
    projects: [
      { name: 'AI Spend Analyzer', featured: true },
      { name: 'Personal Finance Dashboard', featured: true },
      { name: 'Contact Exporter', featured: false },
    ],
    skillCategories: [{ id: 'c1', name: 'Programming' }],
    skills: [{ category_id: 'c1', name: 'Java' }, { category_id: 'c1', name: 'Python' }],
    experience: [{ company: 'ParkNSecure', position: 'Web Development Intern', project: 'Smart Parking System' }],
    education: [{ degree: 'B.Tech CSE', institution: 'GITAM University', period: '2022–2026', score: '8.07' }],
    certifications: [{ provider: 'Google' }, { provider: 'AWS' }],
    achievements: [{ title: 'Smart City Hackathon' }],
    research: [],
    blogPosts: [],
  }

  const projectReply = getChatbotReply('Tell me about your projects', mockPortfolio)
  assert.ok(projectReply.includes('3 published projects'))
  assert.ok(projectReply.includes('AI Spend Analyzer'))
  assert.equal(projectReply.includes('8 featured'), false)

  const customReply = getChatbotReply('Can you relocate?', mockPortfolio, [
    { keywords: ['relocate', 'location'], reply: 'Yes, open to relocating across India.' },
  ])
  assert.equal(customReply, 'Yes, open to relocating across India.')
})

test('strict color lock: zero unapproved hex/rgb/rgba colors outside palette.css', () => {
  const indexCss = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8')
  const adminCss = fs.readFileSync(path.join(ROOT, 'src/pages/admin/admin.css'), 'utf8')
  const colorRegex = /#[0-9a-fA-F]{3,8}\b|rgba?\(/g

  assert.deepEqual(indexCss.match(colorRegex) || [], [])
  assert.deepEqual(adminCss.match(colorRegex) || [], [])
})
