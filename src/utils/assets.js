const BASE = import.meta.env.BASE_URL || '/'

/**
 * Resolves an asset path cleanly across local dev, GitHub Pages subpath,
 * and external Supabase Storage / HTTPS URLs.
 */
export function resolveAssetUrl(url, fallback = '') {
  if (!url || typeof url !== 'string') return fallback
  const trimmed = url.trim()
  if (!trimmed) return fallback

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed
  }

  const normalizedBase = BASE.endsWith('/') ? BASE : `${BASE}/`
  const cleanPath = trimmed.startsWith('/') ? trimmed.slice(1) : trimmed

  if (cleanPath.startsWith(normalizedBase.replace(/^\//, ''))) {
    return `/${cleanPath}`
  }

  return `${normalizedBase}${cleanPath}`
}

export function getPlaceholderProjectImage() {
  return resolveAssetUrl('images/project-placeholder.svg')
}

export function getDefaultProfilePhoto() {
  return resolveAssetUrl('images/profile.jpg')
}

export function isExternalUrl(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url.trim())
}
