import { NextRequest } from 'next/server'

type RateLimitConfig = {
  namespace: string
  limit: number
  windowMs: number
}

type RateLimitEntry = {
  count: number
  resetAt: number
}

const JSON_CONTENT_TYPE = 'application/json'
const RATE_LIMITS = new Map<string, RateLimitEntry>()
const SESSION_TOKEN_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const LANGUAGE_CODE_PATTERN = /^[a-z]{2}(?:[_-][a-z]{2})?$/i
const BOT_USER_AGENT_PATTERN =
  /(?:bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|python-requests|curl|wget|httpclient)/i

export const GOOGLE_PLACES_AUTOCOMPLETE_URL =
  'https://places.googleapis.com/v1/places:autocomplete'
export const GOOGLE_PLACES_DETAILS_BASE_URL = 'https://places.googleapis.com/v1/places'
export const GOOGLE_PLACES_AUTOCOMPLETE_FIELD_MASK =
  'suggestions.placePrediction.placeId,suggestions.placePrediction.text.text,suggestions.placePrediction.structuredFormat.mainText.text,suggestions.placePrediction.structuredFormat.secondaryText.text,suggestions.placePrediction.types'
export const GOOGLE_PLACES_DETAILS_FIELD_MASK = 'location,viewport,types'

export const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
}

export const getGooglePlacesApiKey = (): string | null =>
  process.env.GOOGLE_PLACES_API_KEY?.trim() ||
  process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY?.trim() ||
  null

export function jsonResponse(body: unknown, init?: ResponseInit): Response {
  const headers = new Headers(init?.headers)
  headers.set('Cache-Control', 'no-store')

  return Response.json(body, {
    ...init,
    headers,
  })
}

export function isValidSessionToken(value: unknown): value is string {
  return typeof value === 'string' && SESSION_TOKEN_PATTERN.test(value.trim())
}

export function normalizeLanguageCode(value: unknown): string | null {
  if (typeof value !== 'string') return 'en'

  const normalized = value.trim()
  if (!normalized) return 'en'
  if (normalized.length > 12 || !LANGUAGE_CODE_PATTERN.test(normalized)) return null

  return normalized
}

export function isValidPlaceId(value: unknown): value is string {
  if (typeof value !== 'string') return false

  const normalized = value.trim()
  return normalized.length > 0 && normalized.length <= 255 && /^[A-Za-z0-9:_-]+$/.test(normalized)
}

function getClientAddress(request: NextRequest): string {
  return (
    request.headers.get('cf-connecting-ip')?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  )
}

function hasJsonContentType(request: NextRequest): boolean {
  return request.headers.get('content-type')?.toLowerCase().includes(JSON_CONTENT_TYPE) ?? false
}

function hasSameOriginNavigationHeader(request: NextRequest): boolean {
  const origin = request.headers.get('origin')
  if (origin) {
    return origin === request.nextUrl.origin
  }

  const referer = request.headers.get('referer')
  if (!referer) {
    return true
  }

  try {
    return new URL(referer).origin === request.nextUrl.origin
  } catch {
    return false
  }
}

function hasBrowserUserAgent(request: NextRequest): boolean {
  const userAgent = request.headers.get('user-agent')?.trim()
  if (!userAgent || BOT_USER_AGENT_PATTERN.test(userAgent)) {
    return false
  }

  return /mozilla|chrome|safari|firefox|edg|opr|brave|mobile/i.test(userAgent)
}

function checkRateLimit(request: NextRequest, config: RateLimitConfig): Response | null {
  const now = Date.now()
  const key = `${config.namespace}:${getClientAddress(request)}:${request.headers.get('user-agent') ?? ''}`
  const current = RATE_LIMITS.get(key)

  if (!current || current.resetAt <= now) {
    RATE_LIMITS.set(key, {
      count: 1,
      resetAt: now + config.windowMs,
    })
    return null
  }

  if (current.count >= config.limit) {
    return jsonResponse(
      {
        success: false,
        message: 'Too many Google Places requests. Please try again shortly.',
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.ceil((current.resetAt - now) / 1000)),
        },
      }
    )
  }

  current.count += 1
  return null
}

export function validateGooglePlacesProxyRequest(
  request: NextRequest,
  rateLimitConfig: RateLimitConfig
): Response | null {
  if (!hasJsonContentType(request)) {
    return jsonResponse(
      {
        success: false,
        message: 'Expected application/json request body',
      },
      { status: 415 }
    )
  }

  if (!hasBrowserUserAgent(request)) {
    return jsonResponse(
      {
        success: false,
        message: 'Google Places requests must come from a browser session',
      },
      { status: 403 }
    )
  }

  if (!hasSameOriginNavigationHeader(request)) {
    return jsonResponse(
      {
        success: false,
        message: 'Google Places requests must use the same origin',
      },
      { status: 403 }
    )
  }

  return checkRateLimit(request, rateLimitConfig)
}
