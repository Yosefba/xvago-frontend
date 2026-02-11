import { NextResponse } from 'next/server'
import { buildAlternateAbsoluteUrls, buildCanonicalAbsoluteUrl } from '@/lib/seo/sitemap'
import { createSitemapXmlResponse } from '@/lib/seo/sitemap-response'
import { buildUrlSetXml } from '@/lib/seo/sitemap-xml'

const STATIC_PUBLIC_PATHS = ['/']
const STATIC_SITEMAP_LASTMOD = process.env.SITEMAP_STATIC_LASTMOD ?? new Date().toISOString()

export async function GET() {
  const entries = STATIC_PUBLIC_PATHS.map(path => ({
    loc: buildCanonicalAbsoluteUrl(path),
    alternates: buildAlternateAbsoluteUrls(path),
    lastmod: STATIC_SITEMAP_LASTMOD,
  }))

  const xml = buildUrlSetXml(entries)
  return createSitemapXmlResponse(xml)
}

export const revalidate = false

export const dynamic = 'force-dynamic'

export const runtime = 'nodejs'
