import DOMPurify from 'dompurify'

export function sanitizeHtml(content) {
  return DOMPurify.sanitize(content ?? '', { USE_PROFILES: { html: true } })
}
