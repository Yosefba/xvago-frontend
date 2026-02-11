import { NextResponse } from 'next/server'
import { SITEMAP_CACHE_CONTROL } from '@/lib/seo/sitemap'

export function createSitemapXmlResponse(xml: string): NextResponse {
  const headers = new Headers({
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': SITEMAP_CACHE_CONTROL,
  })

  return new NextResponse(xml, { headers })
}
