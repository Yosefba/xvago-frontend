const DEFAULT_INDEX_PATH = '/sitemap.xml'
const DEFAULT_STATIC_PATH = '/sitemaps/static.xml'
const DEFAULT_HOTELS_PATH_PATTERN = '/sitemaps/hotels/{chunkId}.xml'
const DEFAULT_REGIONS_PATH_PATTERN = '/sitemaps/regions/{chunkId}.xml'

export const DEFAULT_CANONICAL_SITE_URL = 'https://xvago.com'
export const DEFAULT_MANIFEST_PATH = '/active-version.json'
export const SUCCESS_CACHE_CONTROL =
  'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'
export const NOT_FOUND_CACHE_CONTROL = 'public, max-age=0, s-maxage=300'
export const ERROR_CACHE_CONTROL = 'no-store'
export const MANIFEST_CACHE_CONTROL = 'public, max-age=60'

export function matchSitemapRoute(pathname) {
  if (pathname === '/sitemap.xml') {
    return { kind: 'index' }
  }

  if (pathname === '/sitemaps/static.xml') {
    return { kind: 'static' }
  }

  const hotelsMatch = pathname.match(/^\/sitemaps\/hotels\/(\d+)\.xml$/)
  if (hotelsMatch) {
    return { kind: 'hotel', chunkId: Number.parseInt(hotelsMatch[1], 10) }
  }

  const regionsMatch = pathname.match(/^\/sitemaps\/regions\/(\d+)\.xml$/)
  if (regionsMatch) {
    return { kind: 'region', chunkId: Number.parseInt(regionsMatch[1], 10) }
  }

  return null
}

export function normalizeManifest(manifest) {
  if (!manifest || typeof manifest !== 'object') {
    throw new Error('active-version.json did not contain a JSON object')
  }

  if (!manifest.versionPrefix || typeof manifest.versionPrefix !== 'string') {
    throw new Error('active-version.json is missing "versionPrefix"')
  }

  return {
    versionPrefix: manifest.versionPrefix,
    indexPath: manifest.indexPath || DEFAULT_INDEX_PATH,
    staticPath: manifest.staticPath || DEFAULT_STATIC_PATH,
    hotelsPathPattern: manifest.hotelsPathPattern || DEFAULT_HOTELS_PATH_PATTERN,
    regionsPathPattern: manifest.regionsPathPattern || DEFAULT_REGIONS_PATH_PATTERN,
    shardCount: typeof manifest.shardCount === 'number' ? manifest.shardCount : undefined,
    hotelShardCount:
      typeof manifest.hotelShardCount === 'number' ? manifest.hotelShardCount : undefined,
    regionShardCount:
      typeof manifest.regionShardCount === 'number' ? manifest.regionShardCount : undefined,
  }
}

export function resolveRoutePath(route, manifest) {
  switch (route.kind) {
    case 'index':
      return { found: true, path: manifest.indexPath || DEFAULT_INDEX_PATH }
    case 'static':
      return { found: true, path: manifest.staticPath || DEFAULT_STATIC_PATH }
    case 'hotel': {
      const upperBound = manifest.hotelShardCount ?? manifest.shardCount
      if (typeof upperBound === 'number' && route.chunkId >= upperBound) {
        return { found: false }
      }

      return {
        found: true,
        path: (manifest.hotelsPathPattern || DEFAULT_HOTELS_PATH_PATTERN).replace(
          '{chunkId}',
          String(route.chunkId)
        ),
      }
    }
    case 'region':
      if (
        typeof manifest.regionShardCount === 'number' &&
        route.chunkId >= manifest.regionShardCount
      ) {
        return { found: false }
      }

      return {
        found: true,
        path: (manifest.regionsPathPattern || DEFAULT_REGIONS_PATH_PATTERN).replace(
          '{chunkId}',
          String(route.chunkId)
        ),
      }
    default:
      return { found: false }
  }
}

export function isIndexSitemapPath(path, manifest) {
  return normalizeLeadingSlash(path) === normalizeLeadingSlash(manifest.indexPath || DEFAULT_INDEX_PATH)
}

export function rewriteIndexSitemapUrls(xml, canonicalOrigin) {
  if (!xml) {
    return xml
  }

  return xml.replace(
    /(<loc>\s*)([^<]+?)(\s*<\/loc>)/g,
    (_, prefix, url, suffix) => `${prefix}${rewriteAbsoluteUrl(url, canonicalOrigin)}${suffix}`
  )
}

export function toOrigin(value) {
  try {
    return new URL(value).origin
  } catch {
    return DEFAULT_CANONICAL_SITE_URL
  }
}

export function buildSitemapStorageUrl(path, baseUrl) {
  if (!baseUrl) {
    throw new Error('SITEMAP_STORAGE_BASE_URL is not configured')
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return new URL(normalizedPath, ensureTrailingSlash(baseUrl))
}

export function joinPaths(base, suffix) {
  const normalizedBase = base.replace(/^\/+|\/+$/g, '')
  const normalizedSuffix = suffix.replace(/^\/+/, '')
  return `/${normalizedBase}/${normalizedSuffix}`
}

export function createNotFoundResponse() {
  return new Response('Not Found', {
    status: 404,
    headers: {
      'Cache-Control': NOT_FOUND_CACHE_CONTROL,
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}

export function createErrorResponse(error) {
  const message = error instanceof Error ? error.message : 'Unknown sitemap proxy error'
  return new Response(`Sitemap proxy failed: ${message}`, {
    status: 500,
    headers: {
      'Cache-Control': ERROR_CACHE_CONTROL,
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}

export function createMethodNotAllowedResponse() {
  return new Response('Method Not Allowed', {
    status: 405,
    headers: {
      Allow: 'GET, HEAD',
      'Cache-Control': ERROR_CACHE_CONTROL,
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}

export function buildProxyResponseHeaders(upstreamHeaders) {
  const headers = new Headers({
    'Cache-Control': upstreamHeaders.get('cache-control') || SUCCESS_CACHE_CONTROL,
    'Content-Type': upstreamHeaders.get('content-type') || 'application/xml; charset=utf-8',
  })

  copyIfPresent(upstreamHeaders, headers, 'etag')
  copyIfPresent(upstreamHeaders, headers, 'last-modified')

  return headers
}

export function createPublicCacheKey(requestUrl) {
  return new Request(requestUrl.toString(), { method: 'GET' })
}

export function createManifestCacheKey(baseUrl) {
  return new Request(
    `https://sitemap-cache.internal/active-version.json?base=${encodeURIComponent(baseUrl || '')}`,
    { method: 'GET' }
  )
}

export function cloneResponseForRequest(response, method) {
  if (method === 'HEAD') {
    return new Response(null, {
      status: response.status,
      statusText: response.statusText,
      headers: new Headers(response.headers),
    })
  }

  return response
}

function rewriteAbsoluteUrl(rawUrl, canonicalOrigin) {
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

function normalizeSitemapPath(pathname) {
  const versionedPathMatch = pathname.match(/^\/versions\/[^/]+(\/.*)?$/)
  if (versionedPathMatch) {
    return versionedPathMatch[1] || '/'
  }

  return pathname
}

function normalizeLeadingSlash(path) {
  return path.startsWith('/') ? path : `/${path}`
}

function ensureTrailingSlash(value) {
  return value.endsWith('/') ? value : `${value}/`
}

function copyIfPresent(source, target, headerName) {
  const value = source.get(headerName)
  if (value) {
    target.set(headerName, value)
  }
}
