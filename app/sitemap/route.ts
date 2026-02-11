import { NextResponse } from 'next/server'
import { getSitemapHotelsMeta } from '@/lib/api/sitemaps'
import { DEFAULT_SITEMAP_CHUNK_SIZE, toAbsoluteUrl } from '@/lib/seo/sitemap'
import { createSitemapXmlResponse } from '@/lib/seo/sitemap-response'
import { buildSitemapIndexXml } from '@/lib/seo/sitemap-xml'

export async function GET() {
  try {
    const meta = await getSitemapHotelsMeta()
    const chunkSize = meta.chunkSize > 0 ? meta.chunkSize : DEFAULT_SITEMAP_CHUNK_SIZE
    const chunkCount = Math.ceil(meta.totalHotels / chunkSize)
    const lastmod = meta.lastModifiedMax ?? meta.lastGeneratedAt

    const entries = [
      {
        loc: toAbsoluteUrl('/sitemaps/static.xml'),
        lastmod,
      },
      ...Array.from({ length: chunkCount }, (_, chunkId) => ({
        loc: toAbsoluteUrl(`/sitemaps/hotels/${chunkId}.xml`),
        lastmod,
      })),
    ]

    const xml = buildSitemapIndexXml(entries)
    return createSitemapXmlResponse(xml)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown sitemap error'

    return new NextResponse(`Sitemap index generation failed: ${message}`, {
      status: 500,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    })
  }
}

export const revalidate = false

export const dynamic = 'force-dynamic'

export const runtime = 'nodejs'
