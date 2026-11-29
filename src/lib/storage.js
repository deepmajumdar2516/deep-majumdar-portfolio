import { supabase, isSupabaseConfigured } from './supabase'

const IMAGE_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const DOCUMENT_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]

export const ALLOWED_UPLOAD_MIME_TYPES = [...IMAGE_MIME_TYPES, ...DOCUMENT_MIME_TYPES]
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
export const MAX_DOC_SIZE_BYTES = 15 * 1024 * 1024 // 15 MB

export function validateUploadFile(file, accept = 'all') {
  if (!file) throw new Error('No file selected')

  const allowed =
    accept === 'image'
      ? IMAGE_MIME_TYPES
      : accept === 'pdf'
      ? ['application/pdf']
      : accept === 'document'
      ? DOCUMENT_MIME_TYPES
      : ALLOWED_UPLOAD_MIME_TYPES

  if (!allowed.includes(file.type)) {
    const label =
      accept === 'image'
        ? 'JPG, JPEG, PNG, or WEBP images'
        : accept === 'pdf'
        ? 'PDF files'
        : 'JPG, PNG, WEBP, PDF, DOC, or DOCX files'
    throw new Error(`Invalid file type. Allowed: ${label}`)
  }

  const isImg = IMAGE_MIME_TYPES.includes(file.type)
  const maxBytes = isImg ? MAX_IMAGE_SIZE_BYTES : MAX_DOC_SIZE_BYTES
  if (file.size > maxBytes) {
    throw new Error(`File exceeds maximum size of ${isImg ? '5 MB' : '15 MB'}`)
  }
}

function sanitizeFileName(name = 'file') {
  const parts = name.split('.')
  const ext = parts.length > 1 ? `.${parts.pop().toLowerCase().replace(/[^a-z0-9]/g, '')}` : ''
  const base = parts
    .join('.')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
  return `${base || 'asset'}-${Date.now()}${ext}`
}

/**
 * Extracts Supabase storage path from a public URL.
 */
export function extractStoragePath(url) {
  if (!url || typeof url !== 'string') return null
  const marker = '/storage/v1/object/public/portfolio/'
  const idx = url.indexOf(marker)
  if (idx === -1) return null
  return decodeURIComponent(url.slice(idx + marker.length).split('?')[0])
}

/**
 * Uploads a file directly to Supabase Storage with real XHR progress tracking.
 */
export async function uploadStorageFile(file, folder = 'uploads', { accept = 'all', onProgress } = {}) {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase Storage is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  }

  validateUploadFile(file, accept)

  const { data: { session }, error: authError } = await supabase.auth.getSession()
  if (authError || !session?.access_token) {
    throw new Error('Unauthorized: Please sign in as administrator to upload files.')
  }

  const cleanFolder = folder.replace(/^\/+|\/+$/g, '')
  const fileName = sanitizeFileName(file.name)
  const storagePath = `${cleanFolder}/${fileName}`

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL.replace(/\/$/, '')
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

  // Use XMLHttpRequest so callers receive true upload progress events
  await new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const endpoint = `${supabaseUrl}/storage/v1/object/portfolio/${storagePath
      .split('/')
      .map(encodeURIComponent)
      .join('/')}`

    xhr.open('POST', endpoint, true)
    xhr.setRequestHeader('Authorization', `Bearer ${session.access_token}`)
    xhr.setRequestHeader('apikey', supabaseAnonKey)
    xhr.setRequestHeader('x-upsert', 'true')
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream')

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100))
        onProgress(pct)
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        if (typeof onProgress === 'function') onProgress(100)
        resolve()
      } else {
        let message = `Upload failed (${xhr.status})`
        try {
          const parsed = JSON.parse(xhr.responseText)
          message = parsed.message || parsed.error || message
        } catch {
          // ignore parse failure
        }
        reject(new Error(message))
      }
    }

    xhr.onerror = () => reject(new Error('Network error during file upload'))
    xhr.send(file)
  })

  const { data: { publicUrl } } = supabase.storage.from('portfolio').getPublicUrl(storagePath)

  return {
    url: publicUrl,
    path: storagePath,
    name: file.name,
    size: file.size,
    type: file.type,
  }
}

/**
 * Checks whether a storage URL is still referenced in any portfolio table
 * before deleting it from Supabase Storage.
 */
export async function isUrlReferencedAnywhere(targetUrl) {
  if (!isSupabaseConfigured() || !targetUrl) return false

  const checks = [
    supabase.from('profiles').select('id, photo_url, resume_url'),
    supabase.from('projects').select('id, thumbnail_url, report_url, screenshots'),
    supabase.from('certifications').select('id, pdf_url, image_url'),
    supabase.from('experience').select('id, company_logo_url, certificate_url, supporting_docs'),
    supabase.from('education').select('id, supporting_docs'),
    supabase.from('achievements').select('id, image_url, supporting_docs'),
    supabase.from('research').select('id, paper_url'),
    supabase.from('blog_posts').select('id, cover_image_url'),
    supabase.from('portfolio_settings').select('id, og_image_url'),
  ]

  const results = await Promise.all(checks)

  for (const res of results) {
    if (res.error || !res.data) continue
    for (const row of res.data) {
      for (const value of Object.values(row)) {
        if (typeof value === 'string' && value === targetUrl) return true
        if (Array.isArray(value) && value.includes(targetUrl)) return true
      }
    }
  }

  return false
}

/**
 * Safely deletes a file from Supabase Storage ONLY if it is no longer
 * referenced in any database record.
 */
export async function safeDeleteStorageUrl(url) {
  if (!isSupabaseConfigured() || !url) return { deleted: false, reason: 'skipped' }

  const storagePath = extractStoragePath(url)
  if (!storagePath) return { deleted: false, reason: 'external-or-local' }

  const stillReferenced = await isUrlReferencedAnywhere(url)
  if (stillReferenced) {
    return { deleted: false, reason: 'still-referenced' }
  }

  const { error } = await supabase.storage.from('portfolio').remove([storagePath])
  if (error) {
    console.warn('Storage delete warning:', error.message)
    return { deleted: false, reason: error.message }
  }

  return { deleted: true }
}
