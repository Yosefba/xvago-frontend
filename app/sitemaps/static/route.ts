import {
  createSitemapProxyErrorResponse,
  createStaticSitemapProxyResponse,
} from '@/lib/seo/sitemap-distribution'

export async function GET() {
  try {
    return createStaticSitemapProxyResponse()
  } catch (error) {
    return createSitemapProxyErrorResponse(error)
  }
}

export const revalidate = false

export const dynamic = 'force-dynamic'

export const runtime = 'nodejs'
