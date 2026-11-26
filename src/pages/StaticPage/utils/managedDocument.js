import { sanitizeHtml } from '@/utils/sanitizeHtml'

const headingText = text => text.replace(/\s+/g, ' ').trim()

export function buildManagedDocument(content, pageTitle = '') {
  const document = new DOMParser().parseFromString(
    sanitizeHtml(content),
    'text/html',
  )
  const body = document.body
  body
    .querySelectorAll('[style]')
    .forEach(element => element.removeAttribute('style'))

  const leadingHeading = body.querySelector('h1')
  if (
    pageTitle &&
    leadingHeading &&
    headingText(leadingHeading.textContent).toLowerCase() ===
      headingText(pageTitle).toLowerCase() &&
    !leadingHeading.id &&
    !leadingHeading.querySelector('a[href], img, [id]')
  ) {
    leadingHeading.replaceWith(...leadingHeading.querySelectorAll('a[name]'))
  }

  const sections = body.querySelectorAll('h2')
  const headings = sections.length ? sections : body.querySelectorAll('h1, h3')
  const usedIds = new Set(
    [...body.querySelectorAll('[id], a[name]')].map(
      element => element.id || element.getAttribute('name'),
    ),
  )
  const outline = []
  for (const heading of headings) {
    const title = headingText(heading.textContent)
    if (!title) continue
    if (!heading.id) {
      const slug = title
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-|-$/g, '')
      const prefix = 'page-' + (slug || 'section')
      let id = prefix
      let suffix = 2
      while (usedIds.has(id)) id = prefix + '-' + suffix++
      heading.id = id
      usedIds.add(id)
    }
    outline.push({ id: heading.id, title })
  }
  return { html: body.innerHTML, outline }
}
