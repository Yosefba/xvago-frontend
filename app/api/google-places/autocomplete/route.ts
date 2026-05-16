import { NextRequest } from 'next/server'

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

const GOOGLE_PLACES_AUTOCOMPLETE_URL = 'https://places.googleapis.com/v1/places:autocomplete'

const getGooglePlacesApiKey = (): string | null =>
  process.env.GOOGLE_PLACES_API_KEY?.trim() ||
  process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY?.trim() ||
  null

export const runtime = 'nodejs'

export async function POST(request: NextRequest): Promise<Response> {
  const apiKey = getGooglePlacesApiKey()
  if (!apiKey) {
    return Response.json(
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
  } | null
  const input = typeof body?.input === 'string' ? body.input.trim() : ''

  if (input.length < 2) {
    return Response.json({
      success: true,
      data: {
        predictions: [],
      },
    })
  }

  const languageCode =
    typeof body?.languageCode === 'string' && body.languageCode.trim().length > 0
      ? body.languageCode.trim()
      : 'en'

  const upstreamResponse = await fetch(GOOGLE_PLACES_AUTOCOMPLETE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask':
        'suggestions.placePrediction.placeId,suggestions.placePrediction.text.text,suggestions.placePrediction.structuredFormat.mainText.text,suggestions.placePrediction.structuredFormat.secondaryText.text,suggestions.placePrediction.types',
    },
    body: JSON.stringify({
      input,
      languageCode,
    }),
    cache: 'no-store',
  })

  if (!upstreamResponse.ok) {
    const message = await upstreamResponse.text().catch(() => upstreamResponse.statusText)
    return Response.json(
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

  return Response.json({
    success: true,
    data: {
      predictions,
    },
  })
}
