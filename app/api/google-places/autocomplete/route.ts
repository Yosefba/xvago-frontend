import { NextRequest } from 'next/server'
import {
  GOOGLE_PLACES_AUTOCOMPLETE_FIELD_MASK,
  GOOGLE_PLACES_AUTOCOMPLETE_URL,
  getGooglePlacesApiKey,
  isValidSessionToken,
  jsonResponse,
  normalizeLanguageCode,
  validateGooglePlacesProxyRequest,
} from '../_shared'

type GooglePlacePrediction = {
  placeId?: string
  text?: {
    text?: string
  }
  structuredFormat?: {
    mainText?: {
      text?: string
    }
    secondaryText?: {
      text?: string
    }
  }
  types?: string[]
}

type GooglePlacesAutocompleteResponse = {
  suggestions?: Array<{
    placePrediction?: GooglePlacePrediction
  }>
}

export const runtime = 'nodejs'

export async function POST(request: NextRequest): Promise<Response> {
  const invalidRequestResponse = validateGooglePlacesProxyRequest(request, {
    namespace: 'autocomplete',
    limit: 60,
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
    input?: unknown
    languageCode?: unknown
    sessionToken?: unknown
  } | null
  const input = typeof body?.input === 'string' ? body.input.trim() : ''

  if (input.length > 200) {
    return jsonResponse(
      {
        success: false,
        message: 'Autocomplete input is too long',
      },
      { status: 400 }
    )
  }

  if (input.length < 2) {
    return jsonResponse({
      success: true,
      data: {
        predictions: [],
      },
    })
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

  if (!isValidSessionToken(body?.sessionToken)) {
    return jsonResponse(
      {
        success: false,
        message: 'Invalid Google Places session token',
      },
      { status: 400 }
    )
  }

  const sessionToken = body.sessionToken.trim()

  const upstreamResponse = await fetch(GOOGLE_PLACES_AUTOCOMPLETE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': GOOGLE_PLACES_AUTOCOMPLETE_FIELD_MASK,
    },
    body: JSON.stringify({
      input,
      languageCode,
      sessionToken,
    }),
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

  const data = (await upstreamResponse.json()) as GooglePlacesAutocompleteResponse
  const predictions =
    data.suggestions
      ?.map(suggestion => suggestion.placePrediction)
      .filter((prediction): prediction is GooglePlacePrediction => Boolean(prediction?.placeId))
      .map(prediction => ({
        placeId: prediction.placeId ?? '',
        name:
          prediction.structuredFormat?.mainText?.text ||
          prediction.text?.text ||
          prediction.placeId ||
          '',
        description: prediction.text?.text || prediction.structuredFormat?.mainText?.text || '',
        secondaryText: prediction.structuredFormat?.secondaryText?.text || '',
        types: prediction.types ?? [],
      })) ?? []

  return jsonResponse({
    success: true,
    data: {
      predictions,
    },
  })
}
