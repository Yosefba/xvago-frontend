export type SitemapIndexEntry = {
  loc: string
  lastmod?: string
}

export type SitemapUrlEntry = {
  loc: string
  lastmod?: string
  alternates?: Record<string, string>
}

export function buildSitemapIndexXml(entries: SitemapIndexEntry[]): string {
  const body = entries
    .map(entry => {
      const lastmod = entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''
      return `<sitemap><loc>${escapeXml(entry.loc)}</loc>${lastmod}</sitemap>`
    })
    .join('')

  return `<?xml version="1.0" encoding="UTF-8"?>` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</sitemapindex>`
}

export function buildUrlSetXml(entries: SitemapUrlEntry[]): string {
  const hasAlternates = entries.some(entry => entry.alternates && Object.keys(entry.alternates).length > 0)
  const alternateNamespace = hasAlternates ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ''

  const body = entries
    .map(entry => {
      const lastmod = entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''
      const alternates = buildAlternatesXml(entry.alternates)
      return `<url><loc>${escapeXml(entry.loc)}</loc>${lastmod}${alternates}</url>`
    })
    .join('')

  return `<?xml version="1.0" encoding="UTF-8"?>` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${alternateNamespace}>${body}</urlset>`
}

function buildAlternatesXml(alternates: Record<string, string> | undefined): string {
  if (!alternates) return ''

  return Object.entries(alternates)
    .map(
      ([language, href]) =>
        `<xhtml:link rel="alternate" hreflang="${escapeXml(language)}" href="${escapeXml(href)}"/>`
    )
    .join('')
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}
