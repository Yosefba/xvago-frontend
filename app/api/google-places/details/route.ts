import { NextRequest } from 'next/server'
import {
  GOOGLE_PLACES_DETAILS_BASE_URL,
  GOOGLE_PLACES_DETAILS_FIELD_MASK,
  getGooglePlacesApiKey,
  isValidPlaceId,
  isValidSessionToken,
  jsonResponse,
  normalizeLanguageCode,
  validateGooglePlacesProxyRequest,
} from '../_shared'

type GooglePlaceDetailsResponse = {
  location?: {
    latitude?: number
    longitude?: number
  }
  viewport?: {
    low?: {
      latitude?: number
      longitude?: number
    }
    high?: {
      latitude?: number
      longitude?: number
    }
  }
  types?: string[]
}

export const runtime = 'nodejs'

export async function POST(request: NextRequest): Promise<Response> {
  const invalidRequestResponse = validateGooglePlacesProxyRequest(request, {
    namespace: 'details',
    limit: 20,
    windowMs: 60_000,
  })
  if (invalidRequestResponse) {
    return invalidRequestResponse
  }

  const apiKey = getGooglePlacesApiKey()
  if (!apiKey) {
    return jsonResponse(
      {
        success: false,
        message: 'Google Places API key is not configured',
      },
      { status: 501 }
    )
  }

  const body = (await request.json().catch(() => null)) as {
    placeId?: unknown
    sessionToken?: unknown
    languageCode?: unknown
  } | null

  if (!isValidPlaceId(body?.placeId)) {
    return jsonResponse(
      {
        success: false,
        message: 'Invalid Google Places place ID',
      },
      { status: 400 }
    )
  }

  if (!isValidSessionToken(body?.sessionToken)) {
    return jsonResponse(
      {
        success: false,
        message: 'Invalid Google Places session token',
      },
      { status: 400 }
    )
  }

  const languageCode = normalizeLanguageCode(body?.languageCode)
  if (!languageCode) {
    return jsonResponse(
      {
        success: false,
        message: 'Invalid language code',
      },
      { status: 400 }
    )
  }

  const placeId = body.placeId.trim()
  const sessionToken = body.sessionToken.trim()
  const url = new URL(`${GOOGLE_PLACES_DETAILS_BASE_URL}/${encodeURIComponent(placeId)}`)
  url.searchParams.set('sessionToken', sessionToken)
  url.searchParams.set('languageCode', languageCode)

  const upstreamResponse = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': GOOGLE_PLACES_DETAILS_FIELD_MASK,
    },
    cache: 'no-store',
  })

  if (!upstreamResponse.ok) {
    const message = await upstreamResponse.text().catch(() => upstreamResponse.statusText)
    return jsonResponse(
      {
        success: false,
        message: message || upstreamResponse.statusText,
      },
      { status: upstreamResponse.status }
    )
  }

  const data = (await upstreamResponse.json()) as GooglePlaceDetailsResponse

  return jsonResponse({
    success: true,
    data: {
      location: data.location ?? null,
      viewport: data.viewport ?? null,
      types: data.types ?? [],
    },
  })
}
