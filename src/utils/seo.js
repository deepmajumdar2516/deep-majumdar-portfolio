import { resolveAssetUrl } from '../utils/assets'

function setMetaTag(attrName, attrValue, content) {
  if (!content) return
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrValue)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(url) {
  let el = document.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', url)
}

export function updateDocumentSEO({
  title,
  description,
  image,
  type = 'website',
  url,
  structuredData,
}) {
  if (title) document.title = title

  const resolvedDesc = description || 'Deep Majumdar — Java Full Stack Developer & Data Science Portfolio.'
  const resolvedUrl = url || window.location.href.split('#')[0]
  const resolvedImage = image ? resolveAssetUrl(image) : resolveAssetUrl('images/profile.jpg')
  const absoluteImage = resolvedImage.startsWith('http')
    ? resolvedImage
    : `${window.location.origin}${resolvedImage}`

  setMetaTag('name', 'description', resolvedDesc)
  setMetaTag('property', 'og:title', title || document.title)
  setMetaTag('property', 'og:description', resolvedDesc)
  setMetaTag('property', 'og:type', type)
  setMetaTag('property', 'og:url', resolvedUrl)
  setMetaTag('property', 'og:image', absoluteImage)
  setMetaTag('name', 'twitter:card', 'summary_large_image')
  setMetaTag('name', 'twitter:title', title || document.title)
  setMetaTag('name', 'twitter:description', resolvedDesc)
  setMetaTag('name', 'twitter:image', absoluteImage)

  setCanonical(resolvedUrl)

  if (structuredData) {
    let script = document.getElementById('portfolio-json-ld')
    if (!script) {
      script = document.createElement('script')
      script.id = 'portfolio-json-ld'
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(structuredData)
  }
}
