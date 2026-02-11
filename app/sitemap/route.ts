import {
  createIndexSitemapProxyResponse,
  createSitemapProxyErrorResponse,
} from '@/lib/seo/sitemap-distribution'

export async function GET() {
  try {
    return createIndexSitemapProxyResponse()
  } catch (error) {
    return createSitemapProxyErrorResponse(error)
  }
}

export const revalidate = false

export const dynamic = 'force-dynamic'

export const runtime = 'nodejs'
