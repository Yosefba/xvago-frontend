const PROXY_CACHE_CONTROL = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'
const DEFAULT_MANIFEST_PATH = '/active-version.json'
const MANIFEST_REVALIDATE_SECONDS = 60
const SITEMAP_PROXY_REVALIDATE_SECONDS = 3600
const CANONICAL_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://xvago.com'
const MANIFEST_CACHE_TTL_MS = MANIFEST_REVALIDATE_SECONDS * 1000

type ActiveVersionManifest = {
  versionPrefix: string
  indexPath: string
  staticPath: string
  hotelsPathPattern: string
  regionsPathPattern: string
  shardCount?: number
  hotelShardCount?: number
  regionShardCount?: number
}

let manifestCache: ActiveVersionManifest | null = null
let manifestCacheExpiresAt = 0

export async function createIndexSitemapProxyResponse(): Promise<Response> {
  const manifest = await getActiveVersionManifest()
  const path = manifest.indexPath || '/sitemap.xml'
  return proxyVersionedSitemap(path, manifest)
}

export async function createStaticSitemapProxyResponse(): Promise<Response> {
  const manifest = await getActiveVersionManifest()
  const path = manifest.staticPath || '/sitemaps/static.xml'
  return proxyVersionedSitemap(path, manifest)
}

export async function createHotelSitemapProxyResponse(chunkId: number): Promise<Response> {
  const manifest = await getActiveVersionManifest()
  const upperBound = manifest.hotelShardCount ?? manifest.shardCount
  if (typeof upperBound === 'number' && chunkId >= upperBound) {
    return new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
  }
  const pattern = manifest.hotelsPathPattern || '/sitemaps/hotels/{chunkId}.xml'
  const path = pattern.replace('{chunkId}', String(chunkId))
  return proxyVersionedSitemap(path, manifest)
}

export async function createRegionSitemapProxyResponse(chunkId: number): Promise<Response> {
  const manifest = await getActiveVersionManifest()
  if (typeof manifest.regionShardCount === 'number' && chunkId >= manifest.regionShardCount) {
    return new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
  }
  const pattern = manifest.regionsPathPattern || '/sitemaps/regions/{chunkId}.xml'
  const path = pattern.replace('{chunkId}', String(chunkId))
  return proxyVersionedSitemap(path, manifest)
}

export function createSitemapProxyErrorResponse(error: unknown): Response {
  const message = error instanceof Error ? error.message : 'Unknown sitemap proxy error'

  return new Response(`Sitemap proxy failed: ${message}`, {
    status: 500,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

async function getActiveVersionManifest(): Promise<ActiveVersionManifest> {
  const now = Date.now()
  if (manifestCache && manifestCacheExpiresAt > now) {
    return manifestCache
  }

  const manifestUrl = buildSitemapStorageUrl(DEFAULT_MANIFEST_PATH)

  const response = await fetch(manifestUrl, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error(`active-version.json fetch failed (${response.status})`)
  }

  const manifest = (await response.json()) as Partial<ActiveVersionManifest>
  if (!manifest.versionPrefix || typeof manifest.versionPrefix !== 'string') {
    throw new Error('active-version.json is missing "versionPrefix"')
  }

  const normalizedManifest = {
    versionPrefix: manifest.versionPrefix,
    indexPath: manifest.indexPath || '/sitemap.xml',
    staticPath: manifest.staticPath || '/sitemaps/static.xml',
    hotelsPathPattern: manifest.hotelsPathPattern || '/sitemaps/hotels/{chunkId}.xml',
    regionsPathPattern: manifest.regionsPathPattern || '/sitemaps/regions/{chunkId}.xml',
    shardCount: typeof manifest.shardCount === 'number' ? manifest.shardCount : undefined,
    hotelShardCount:
      typeof manifest.hotelShardCount === 'number' ? manifest.hotelShardCount : undefined,
    regionShardCount:
      typeof manifest.regionShardCount === 'number' ? manifest.regionShardCount : undefined,
  }

  manifestCache = normalizedManifest
  manifestCacheExpiresAt = now + MANIFEST_CACHE_TTL_MS

  return normalizedManifest
}

async function proxyVersionedSitemap(
  path: string,
  manifest: ActiveVersionManifest
): Promise<Response> {
  const isIndexSitemap = isIndexSitemapPath(path, manifest)
  const storagePath = joinPaths(manifest.versionPrefix, path)
  const upstreamUrl = buildSitemapStorageUrl(storagePath)

  const upstream = await fetch(upstreamUrl, {
    method: 'GET',
    headers: {
      Accept: 'application/xml,text/xml;q=0.9,*/*;q=0.8',
    },
    ...(isIndexSitemap
      ? {
          next: {
            revalidate: SITEMAP_PROXY_REVALIDATE_SECONDS,
          },
        }
      : {
          cache: 'no-store',
        }),
  })

  if (upstream.status === 404) {
    return new Response('Not Found', { status: 404, headers: { 'Cache-Control': 'no-store' } })
  }

  if (!upstream.ok) {
    throw new Error(`upstream sitemap fetch failed (${upstream.status})`)
  }

  const headers = new Headers({
    'Content-Type': upstream.headers.get('content-type') || 'application/xml; charset=utf-8',
    'Cache-Control': upstream.headers.get('cache-control') || PROXY_CACHE_CONTROL,
  })

  copyIfPresent(upstream.headers, headers, 'etag')
  copyIfPresent(upstream.headers, headers, 'last-modified')

  // Rewriting only the sitemap index avoids expensive full-text processing on large child files.
  if (isIndexSitemap) {
    const canonicalOrigin = toOrigin(CANONICAL_SITE_URL)
    const upstreamBody = await upstream.text()
    const normalizedBody = rewriteIndexSitemapUrls(upstreamBody, canonicalOrigin)

    return new Response(normalizedBody, {
      status: 200,
      headers,
    })
  }

  return new Response(upstream.body, {
    status: 200,
    headers,
  })
}

function buildSitemapStorageUrl(path: string): URL {
  const baseUrl = process.env.SITEMAP_STORAGE_BASE_URL

  if (!baseUrl) {
    throw new Error('SITEMAP_STORAGE_BASE_URL is not configured')
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return new URL(normalizedPath, ensureTrailingSlash(baseUrl))
}

function joinPaths(base: string, suffix: string): string {
  const normalizedBase = base.replace(/^\/+|\/+$/g, '')
  const normalizedSuffix = suffix.replace(/^\/+/, '')
  return `/${normalizedBase}/${normalizedSuffix}`
}

function ensureTrailingSlash(value: string): string {
  return value.endsWith('/') ? value : `${value}/`
}

function copyIfPresent(source: Headers, target: Headers, headerName: string): void {
  const value = source.get(headerName)
  if (value) {
    target.set(headerName, value)
  }
}

function isIndexSitemapPath(path: string, manifest: ActiveVersionManifest): boolean {
  const normalizedPath = normalizeLeadingSlash(path)
  const normalizedIndexPath = normalizeLeadingSlash(manifest.indexPath || '/sitemap.xml')
  return normalizedPath === normalizedIndexPath
}

function rewriteIndexSitemapUrls(xml: string, canonicalOrigin: string): string {
  if (!xml) {
    return xml
  }

  return xml.replace(
    /(<loc>\s*)([^<]+?)(\s*<\/loc>)/g,
    (_, prefix: string, url: string, suffix: string) => {
      return `${prefix}${rewriteAbsoluteUrl(url, canonicalOrigin)}${suffix}`
    }
  )
}

function rewriteAbsoluteUrl(rawUrl: string, canonicalOrigin: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) {
    return rawUrl
  }

  try {
    const parsed = new URL(trimmed)
    const normalizedPath = normalizeSitemapPath(parsed.pathname)
    return new URL(`${normalizedPath}${parsed.search}${parsed.hash}`, canonicalOrigin).toString()
  } catch {
    return rawUrl
  }
}

function normalizeSitemapPath(pathname: string): string {
  const versionedPathMatch = pathname.match(/^\/versions\/[^/]+(\/.*)?$/)
  if (versionedPathMatch) {
    return versionedPathMatch[1] || '/'
  }

  return pathname
}

function toOrigin(value: string): string {
  try {
    return new URL(value).origin
  } catch {
    return 'https://xvago.com'
  }
}

function normalizeLeadingSlash(path: string): string {
  return path.startsWith('/') ? path : `/${path}`
}
