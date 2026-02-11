import { NextResponse } from 'next/server'
import { buildHotelSlug } from '@/lib/search/hotel-slug'
import { getSitemapHotelsChunk, getSitemapHotelsMeta } from '@/lib/api/sitemaps'
import {
  DEFAULT_SITEMAP_CHUNK_SIZE,
  MAX_SITEMAP_UNCOMPRESSED_BYTES,
  MAX_SITEMAP_URLS_PER_FILE,
  buildAlternateAbsoluteUrls,
  buildCanonicalAbsoluteUrl,
} from '@/lib/seo/sitemap'
import { createSitemapXmlResponse } from '@/lib/seo/sitemap-response'
import { buildUrlSetXml } from '@/lib/seo/sitemap-xml'

type RouteContext = {
  params: Promise<{ chunkId: string }>
}

export async function GET(_: Request, { params }: RouteContext) {
  const { chunkId: chunkIdParam } = await params
  const normalizedChunkId = chunkIdParam.endsWith('.xml')
    ? chunkIdParam.slice(0, -4)
    : chunkIdParam
  const chunkId = Number.parseInt(normalizedChunkId, 10)

  if (!Number.isInteger(chunkId) || chunkId < 0) {
    return new NextResponse('Not Found', { status: 404 })
  }

  let meta
  try {
    meta = await getSitemapHotelsMeta()
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown sitemap error'
    return new NextResponse(`Hotel sitemap metadata request failed: ${message}`, {
      status: 500,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    })
  }

  const chunkSize = meta.chunkSize > 0 ? meta.chunkSize : DEFAULT_SITEMAP_CHUNK_SIZE
  const chunkCount = Math.ceil(meta.totalHotels / chunkSize)

  if (chunkId >= chunkCount) {
    return new NextResponse('Not Found', { status: 404 })
  }

  try {
    const chunk = await getSitemapHotelsChunk(chunkId, chunkSize)
    const fallbackLastmod = meta.lastGeneratedAt

    const entries = chunk.items
      .filter(item => item.isActive)
      .map(item => {
        const hotelSlug = buildHotelSlug(item.name ?? String(item.hid), item.hid)
        const hotelPath = `/hotels/${hotelSlug}`

        return {
          loc: buildCanonicalAbsoluteUrl(hotelPath),
          alternates: buildAlternateAbsoluteUrls(hotelPath),
          lastmod: item.updatedAt ?? fallbackLastmod,
        }
      })

    if (entries.length > MAX_SITEMAP_URLS_PER_FILE) {
      return new NextResponse(
        `Hotel sitemap chunk ${chunkId} has ${entries.length} URLs; maximum is ${MAX_SITEMAP_URLS_PER_FILE}.`,
        {
          status: 500,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        }
      )
    }

    const xml = buildUrlSetXml(entries)

    if (Buffer.byteLength(xml, 'utf8') > MAX_SITEMAP_UNCOMPRESSED_BYTES) {
      return new NextResponse(
        `Hotel sitemap chunk ${chunkId} exceeded ${MAX_SITEMAP_UNCOMPRESSED_BYTES} uncompressed bytes.`,
        {
          status: 500,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        }
      )
    }

    return createSitemapXmlResponse(xml)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown sitemap error'

    return new NextResponse(`Hotel sitemap generation failed for chunk ${chunkId}: ${message}`, {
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
