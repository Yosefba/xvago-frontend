import { NextResponse } from 'next/server'
import {
  createRegionSitemapProxyResponse,
  createSitemapProxyErrorResponse,
} from '@/lib/seo/sitemap-distribution'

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

  try {
    return await createRegionSitemapProxyResponse(chunkId)
  } catch (error) {
    return createSitemapProxyErrorResponse(error)
  }
}

export const revalidate = false

export const dynamic = 'force-dynamic'

export const runtime = 'nodejs'
