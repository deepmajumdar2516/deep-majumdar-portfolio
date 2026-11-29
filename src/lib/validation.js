export function slugify(text = '') {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function isValidEmail(email = '') {
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email.trim())
}

export function isValidUrl(url = '', allowEmpty = true) {
  const trimmed = (url || '').trim()
  if (!trimmed) return allowEmpty
  if (trimmed.startsWith('/')) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

export function sanitizeUrl(url = '') {
  const trimmed = (url || '').trim()
  if (!trimmed) return ''
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
      return trimmed
    }
    return ''
  } catch {
    return ''
  }
}

export function sanitizeText(value = '', maxLength = 5000) {
  if (typeof value !== 'string') return ''
  return value.replace(/\0/g, '').trim().slice(0, maxLength)
}

export function calculateReadTime(markdown = '') {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / 200))
  return `${minutes} min read`
}

export function formatDateRange(startDate, endDate, currentlyWorking = false, fallbackPeriod = '') {
  const fmt = (d) => {
    if (!d) return ''
    const parsed = new Date(d)
    if (Number.isNaN(parsed.getTime())) return d
    return parsed.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }

  const start = fmt(startDate)
  const end = currentlyWorking ? 'Present' : fmt(endDate)

  if (start && end) return `${start} – ${end}`
  if (start) return start
  if (end) return end
  return fallbackPeriod || ''
}
