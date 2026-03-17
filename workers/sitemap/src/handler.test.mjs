import test from 'node:test'
import assert from 'node:assert/strict'
import { handleSitemapRequest } from './handler.mjs'
import {
  buildProxyResponseHeaders,
  matchSitemapRoute,
  normalizeManifest,
  resolveRoutePath,
  rewriteIndexSitemapUrls,
} from './core.mjs'

test('matchSitemapRoute parses supported routes', () => {
  assert.deepEqual(matchSitemapRoute('/sitemap.xml'), { kind: 'index' })
  assert.deepEqual(matchSitemapRoute('/sitemaps/static.xml'), { kind: 'static' })
  assert.deepEqual(matchSitemapRoute('/sitemaps/hotels/12.xml'), { kind: 'hotel', chunkId: 12 })
  assert.deepEqual(matchSitemapRoute('/sitemaps/regions/3.xml'), { kind: 'region', chunkId: 3 })
  assert.equal(matchSitemapRoute('/sitemaps/regions/abc.xml'), null)
})

test('rewriteIndexSitemapUrls strips version prefixes and rewrites host', () => {
  const xml =
    '<sitemapindex><sitemap><loc>https://pub.example.com/versions/v42/sitemaps/regions/3.xml?x=1</loc></sitemap></sitemapindex>'

  const rewritten = rewriteIndexSitemapUrls(xml, 'https://xvago.com')

  assert.equal(
    rewritten,
    '<sitemapindex><sitemap><loc>https://xvago.com/sitemaps/regions/3.xml?x=1</loc></sitemap></sitemapindex>'
  )
})

test('resolveRoutePath enforces chunk bounds from manifest', () => {
  const manifest = normalizeManifest({
    versionPrefix: 'versions/v42',
    hotelShardCount: 2,
    regionShardCount: 3,
  })

  assert.deepEqual(resolveRoutePath({ kind: 'hotel', chunkId: 1 }, manifest), {
    found: true,
    path: '/sitemaps/hotels/1.xml',
  })
  assert.deepEqual(resolveRoutePath({ kind: 'hotel', chunkId: 2 }, manifest), { found: false })
  assert.deepEqual(resolveRoutePath({ kind: 'region', chunkId: 2 }, manifest), {
    found: true,
    path: '/sitemaps/regions/2.xml',
  })
  assert.deepEqual(resolveRoutePath({ kind: 'region', chunkId: 3 }, manifest), { found: false })
})

test('buildProxyResponseHeaders preserves content metadata', () => {
  const headers = buildProxyResponseHeaders(
    new Headers({
      'cache-control': 'public, s-maxage=120',
      'content-type': 'application/xml',
      etag: '"abc"',
      'last-modified': 'Tue, 11 Mar 2025 10:00:00 GMT',
    })
  )

  assert.equal(headers.get('cache-control'), 'public, s-maxage=120')
  assert.equal(headers.get('content-type'), 'application/xml')
  assert.equal(headers.get('etag'), '"abc"')
  assert.equal(headers.get('last-modified'), 'Tue, 11 Mar 2025 10:00:00 GMT')
})

test('handleSitemapRequest rewrites index sitemap URLs and caches the public response', async () => {
  const fetchCalls = []
  const cache = createMemoryCache()
  const ctx = createExecutionContext()
  const env = {
    SITEMAP_STORAGE_BASE_URL: 'https://pub.example.com',
    CANONICAL_SITE_URL: 'https://xvago.com',
  }

  const response = await handleSitemapRequest(
    new Request('https://xvago.com/sitemap.xml'),
    env,
    ctx,
    {
      cache,
      fetchImpl: async (input, init) => {
        const url = input instanceof URL ? input.toString() : input.url
        fetchCalls.push({ url, method: init?.method || 'GET' })

        if (url === 'https://pub.example.com/active-version.json') {
          return Response.json({ versionPrefix: 'versions/v42' })
        }

        if (url === 'https://pub.example.com/versions/v42/sitemap.xml') {
          return new Response(
            '<sitemapindex><sitemap><loc>https://pub.example.com/versions/v42/sitemaps/regions/3.xml</loc></sitemap></sitemapindex>',
            {
              headers: {
                'content-type': 'application/xml',
                etag: '"sitemap-index"',
              },
            }
          )
        }

        throw new Error(`Unexpected fetch: ${url}`)
      },
    }
  )

  await Promise.all(ctx.pending)

  assert.equal(response.status, 200)
  assert.equal(response.headers.get('etag'), '"sitemap-index"')
  assert.match(await response.text(), /https:\/\/xvago\.com\/sitemaps\/regions\/3\.xml/)
  assert.equal(fetchCalls.length, 2)

  const cached = await handleSitemapRequest(
    new Request('https://xvago.com/sitemap.xml'),
    env,
    createExecutionContext(),
    {
      cache,
      fetchImpl: async () => {
        throw new Error('cache miss')
      },
    }
  )

  assert.equal(cached.status, 200)
  assert.match(await cached.text(), /https:\/\/xvago\.com\/sitemaps\/regions\/3\.xml/)
})

test('handleSitemapRequest streams child sitemap responses without rewriting', async () => {
  const env = {
    SITEMAP_STORAGE_BASE_URL: 'https://pub.example.com',
    CANONICAL_SITE_URL: 'https://xvago.com',
  }

  const response = await handleSitemapRequest(
    new Request('https://xvago.com/sitemaps/regions/3.xml'),
    env,
    createExecutionContext(),
    {
      cache: createMemoryCache(),
      fetchImpl: async (input) => {
        const url = input instanceof URL ? input.toString() : input.url

        if (url === 'https://pub.example.com/active-version.json') {
          return Response.json({
            versionPrefix: 'versions/v42',
            regionShardCount: 5,
          })
        }

        return new Response(
          '<urlset><url><loc>https://pub.example.com/versions/v42/hotels/42</loc></url></urlset>',
          {
            headers: {
              'content-type': 'application/xml',
            },
          }
        )
      },
    }
  )

  assert.equal(response.status, 200)
  assert.equal(
    await response.text(),
    '<urlset><url><loc>https://pub.example.com/versions/v42/hotels/42</loc></url></urlset>'
  )
})

test('handleSitemapRequest returns 404 without upstream fetch for invalid chunk ids', async () => {
  let fetchCount = 0

  const response = await handleSitemapRequest(
    new Request('https://xvago.com/sitemaps/regions/not-a-number.xml'),
    {
      SITEMAP_STORAGE_BASE_URL: 'https://pub.example.com',
    },
    createExecutionContext(),
    {
      cache: createMemoryCache(),
      fetchImpl: async () => {
        fetchCount += 1
        throw new Error('unexpected fetch')
      },
    }
  )

  assert.equal(response.status, 404)
  assert.equal(fetchCount, 0)
})

test('handleSitemapRequest returns 404 when upstream sitemap is missing', async () => {
  const response = await handleSitemapRequest(
    new Request('https://xvago.com/sitemaps/regions/3.xml'),
    {
      SITEMAP_STORAGE_BASE_URL: 'https://pub.example.com',
    },
    createExecutionContext(),
    {
      cache: createMemoryCache(),
      fetchImpl: async (input) => {
        const url = input instanceof URL ? input.toString() : input.url

        if (url === 'https://pub.example.com/active-version.json') {
          return Response.json({
            versionPrefix: 'versions/v42',
            regionShardCount: 5,
          })
        }

        return new Response('Not Found', { status: 404 })
      },
    }
  )

  assert.equal(response.status, 404)
  assert.equal(await response.text(), 'Not Found')
})

function createMemoryCache() {
  const entries = new Map()

  return {
    async match(request) {
      const key = request.url
      const response = entries.get(key)
      return response ? response.clone() : undefined
    },
    async put(request, response) {
      entries.set(request.url, response.clone())
    },
  }
}

function createExecutionContext() {
  return {
    pending: [],
    waitUntil(promise) {
      this.pending.push(Promise.resolve(promise))
    },
  }
}
