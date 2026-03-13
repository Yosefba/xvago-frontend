import {
  DEFAULT_CANONICAL_SITE_URL,
  DEFAULT_MANIFEST_PATH,
  MANIFEST_CACHE_CONTROL,
  buildProxyResponseHeaders,
  buildSitemapStorageUrl,
  cloneResponseForRequest,
  createErrorResponse,
  createManifestCacheKey,
  createMethodNotAllowedResponse,
  createNotFoundResponse,
  createPublicCacheKey,
  isIndexSitemapPath,
  joinPaths,
  matchSitemapRoute,
  normalizeManifest,
  resolveRoutePath,
  rewriteIndexSitemapUrls,
  toOrigin,
} from './core.mjs'

export async function handleSitemapRequest(request, env, ctx, deps = {}) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return createMethodNotAllowedResponse()
  }

  const requestUrl = new URL(request.url)
  const route = matchSitemapRoute(requestUrl.pathname)
  if (!route) {
    return createNotFoundResponse()
  }

  const cache = deps.cache ?? globalThis.caches?.default
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch
  const publicCacheKey = createPublicCacheKey(requestUrl)
  const cachedResponse = cache ? await cache.match(publicCacheKey) : null

  if (cachedResponse) {
    return cloneResponseForRequest(cachedResponse, request.method)
  }

  try {
    const manifest = await getActiveVersionManifest(env, ctx, { cache, fetchImpl })
    const resolvedRoute = resolveRoutePath(route, manifest)

    if (!resolvedRoute.found) {
      const notFoundResponse = createNotFoundResponse()
      putInCache(cache, publicCacheKey, notFoundResponse, ctx, request.method)
      return cloneResponseForRequest(notFoundResponse, request.method)
    }

    const storagePath = joinPaths(manifest.versionPrefix, resolvedRoute.path)
    const upstreamUrl = buildSitemapStorageUrl(storagePath, env.SITEMAP_STORAGE_BASE_URL)
    const upstream = await fetchImpl(upstreamUrl, {
      method: request.method,
      headers: {
        Accept: 'application/xml,text/xml;q=0.9,*/*;q=0.8',
      },
    })

    if (upstream.status === 404) {
      const notFoundResponse = createNotFoundResponse()
      putInCache(cache, publicCacheKey, notFoundResponse, ctx, request.method)
      return cloneResponseForRequest(notFoundResponse, request.method)
    }

    if (!upstream.ok) {
      throw new Error(`upstream sitemap fetch failed (${upstream.status})`)
    }

    const response = await createUpstreamResponse({
      canonicalSiteUrl: env.CANONICAL_SITE_URL || DEFAULT_CANONICAL_SITE_URL,
      manifest,
      path: resolvedRoute.path,
      requestMethod: request.method,
      upstream,
    })

    putInCache(cache, publicCacheKey, response, ctx, request.method)
    return cloneResponseForRequest(response, request.method)
  } catch (error) {
    return createErrorResponse(error)
  }
}

async function getActiveVersionManifest(env, ctx, { cache, fetchImpl }) {
  const cacheKey = createManifestCacheKey(env.SITEMAP_STORAGE_BASE_URL)
  const cachedManifestResponse = cache ? await cache.match(cacheKey) : null

  if (cachedManifestResponse) {
    return normalizeManifest(await cachedManifestResponse.json())
  }

  const manifestUrl = buildSitemapStorageUrl(DEFAULT_MANIFEST_PATH, env.SITEMAP_STORAGE_BASE_URL)
  const response = await fetchImpl(manifestUrl, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    throw new Error(`active-version.json fetch failed (${response.status})`)
  }

  const manifest = normalizeManifest(await response.json())

  if (cache) {
    const cacheableManifest = new Response(JSON.stringify(manifest), {
      status: 200,
      headers: {
        'Cache-Control': MANIFEST_CACHE_CONTROL,
        'Content-Type': 'application/json; charset=utf-8',
      },
    })

    scheduleCachePut(cache, cacheKey, cacheableManifest, ctx)
  }

  return manifest
}

async function createUpstreamResponse({
  canonicalSiteUrl,
  manifest,
  path,
  requestMethod,
  upstream,
}) {
  const headers = buildProxyResponseHeaders(upstream.headers)

  if (requestMethod === 'HEAD') {
    return new Response(null, {
      status: upstream.status,
      headers,
    })
  }

  if (isIndexSitemapPath(path, manifest)) {
    const canonicalOrigin = toOrigin(canonicalSiteUrl)
    const upstreamBody = await upstream.text()
    const rewrittenBody = rewriteIndexSitemapUrls(upstreamBody, canonicalOrigin)

    return new Response(rewrittenBody, {
      status: upstream.status,
      headers,
    })
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers,
  })
}

function putInCache(cache, key, response, ctx, requestMethod) {
  if (!cache || requestMethod !== 'GET') {
    return
  }

  scheduleCachePut(cache, key, response, ctx)
}

function scheduleCachePut(cache, key, response, ctx) {
  const write = cache.put(key, response.clone())
  if (ctx?.waitUntil) {
    ctx.waitUntil(write)
    return
  }

  void write
}
