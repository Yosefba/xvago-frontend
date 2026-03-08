import { NextRequest } from 'next/server'
import {
  CURRENCY_COOKIE_NAME,
  CURRENCY_HEADER_NAME,
  CURRENCY_PROXY_SECRET_HEADER_NAME,
  CURRENCY_SOURCE_HEADER_NAME,
  isSupportedCurrency,
  normalizeCurrencySource,
} from '@/lib/currency/constants'
import { AUTH_COOKIE_NAME } from '@/lib/auth/constants'
import { readCountryCodeFromHeaders, resolveCurrencyContext } from '@/lib/currency/resolution'

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'host',
])

function resolveProxyTargetBase(): string | null {
  const fromServerEnv = process.env.API_PROXY_TARGET_URL?.trim()
  const fallbackPublic = process.env.NEXT_PUBLIC_API_URL?.trim()
  const rawBase = fromServerEnv || fallbackPublic
  if (!rawBase) return null

  const withoutTrailingSlash = rawBase.replace(/\/+$/, '')
  return withoutTrailingSlash.endsWith('/api') ? withoutTrailingSlash : `${withoutTrailingSlash}/api`
}

function buildTargetUrl(request: NextRequest, pathSegments: string[]): string {
  const base = resolveProxyTargetBase()
  if (!base) {
    throw new Error('Missing API proxy target. Set API_PROXY_TARGET_URL.')
  }

  const encodedPath = pathSegments.map(segment => encodeURIComponent(segment)).join('/')
  const pathname = encodedPath.length > 0 ? `/${encodedPath}` : ''
  const target = new URL(`${base}${pathname}`)
  target.search = request.nextUrl.search
  return target.toString()
}

function resolveCurrencyHeaders(request: NextRequest): { currency: string; source: string } {
  const incomingCurrencyHeader = request.headers.get(CURRENCY_HEADER_NAME)
  const incomingSourceHeader = request.headers.get(CURRENCY_SOURCE_HEADER_NAME)

  if (incomingCurrencyHeader) {
    const normalizedCurrency = incomingCurrencyHeader.toUpperCase()
    if (isSupportedCurrency(normalizedCurrency)) {
      return {
        currency: normalizedCurrency,
        source: normalizeCurrencySource(incomingSourceHeader),
      }
    }
  }

  const resolved = resolveCurrencyContext({
    authToken: request.cookies.get(AUTH_COOKIE_NAME)?.value,
    currencyCookie: request.cookies.get(CURRENCY_COOKIE_NAME)?.value,
    countryCode: readCountryCodeFromHeaders(request.headers),
  })

  return {
    currency: resolved.currency,
    source: resolved.source,
  }
}

function buildUpstreamHeaders(request: NextRequest): Headers {
  const headers = new Headers()

  request.headers.forEach((value, key) => {
    const normalizedKey = key.toLowerCase()
    if (HOP_BY_HOP_HEADERS.has(normalizedKey)) {
      return
    }

    headers.set(key, value)
  })

  const currencyHeaders = resolveCurrencyHeaders(request)
  headers.set(CURRENCY_HEADER_NAME, currencyHeaders.currency)
  headers.set(CURRENCY_SOURCE_HEADER_NAME, currencyHeaders.source)

  const proxySecret = process.env.API_PROXY_SECRET
  if (proxySecret) {
    headers.set(CURRENCY_PROXY_SECRET_HEADER_NAME, proxySecret)
  }

  return headers
}

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<Response> {
  const { path } = await context.params
  const targetUrl = buildTargetUrl(request, path ?? [])
  const headers = buildUpstreamHeaders(request)

  const method = request.method.toUpperCase()
  const canHaveBody = method !== 'GET' && method !== 'HEAD'
  const body = canHaveBody ? request.body : null

  const upstreamResponse = await fetch(targetUrl, {
    method,
    headers,
    body: body ?? undefined,
    cache: 'no-store',
    redirect: 'manual',
    ...(body ? ({ duplex: 'half' } as RequestInit) : {}),
  })

  const responseHeaders = new Headers(upstreamResponse.headers)
  responseHeaders.set('Cache-Control', 'no-store')

  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers: responseHeaders,
  })
}

async function handle(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<Response> {
  try {
    return await proxyRequest(request, context)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown proxy error'
    return Response.json(
      {
        error: 'API_PROXY_ERROR',
        message,
      },
      {
        status: 502,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    )
  }
}

export const runtime = 'nodejs'

export const GET = handle
export const POST = handle
export const PUT = handle
export const PATCH = handle
export const DELETE = handle
export const OPTIONS = handle
export const HEAD = handle
