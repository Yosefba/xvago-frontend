import type { HotelPageDto } from '@/lib/api/hotels'

const DEFAULT_HOTEL_IMAGE = '/og-homepage.png'
const DEFAULT_HOTEL_IMAGE_SIZE = '1200x616'

function normalizeWhitespace(value?: string | null): string {
  return value?.replace(/\s+/g, ' ').trim() ?? ''
}

function joinAbsoluteUrl(baseUrl: string, pathOrUrl: string): string {
  return new URL(pathOrUrl, baseUrl).toString()
}

export function resolveHotelImageUrl(baseUrl: string, image?: string | null): string {
  const normalizedImage = normalizeWhitespace(image)?.replace('{size}', DEFAULT_HOTEL_IMAGE_SIZE)

  if (!normalizedImage) {
    return joinAbsoluteUrl(baseUrl, DEFAULT_HOTEL_IMAGE)
  }

  return joinAbsoluteUrl(baseUrl, normalizedImage)
}

export function trimDescription(text?: string | null, maxLength: number = 160): string {
  const normalizedText = normalizeWhitespace(text)

  if (!normalizedText) {
    return ''
  }

  if (normalizedText.length <= maxLength) {
    return normalizedText
  }

  const trimmed = normalizedText.slice(0, maxLength - 1)
  const safeBoundary = trimmed.lastIndexOf(' ')

  return `${(safeBoundary > 80 ? trimmed.slice(0, safeBoundary) : trimmed).trimEnd()}...`
}

export function extractAddressParts(address?: string | null): {
  streetAddress?: string
  addressLocality?: string
  addressCountry?: string
  locationLabel?: string
} {
  const normalizedAddress = normalizeWhitespace(address)

  if (!normalizedAddress) {
    return {}
  }

  const parts = normalizedAddress
    .split(',')
    .map(part => part.trim())
    .filter(Boolean)

  if (parts.length === 0) {
    return {}
  }

  const addressCountry = parts.length > 1 ? parts.at(-1) : undefined
  const addressLocality = parts.length > 2 ? parts.at(-2) : parts.length > 1 ? parts.at(-1) : undefined
  const locationParts = [addressLocality, addressCountry].filter(
    (part, index, values) => Boolean(part) && values.indexOf(part) === index
  )

  return {
    streetAddress: normalizedAddress,
    addressLocality,
    addressCountry,
    locationLabel: locationParts.join(', ') || undefined,
  }
}

export function buildHotelSeoTitle(hotel: HotelPageDto, fallbackName: string): string {
  const name = normalizeWhitespace(hotel.name) || fallbackName
  const { locationLabel } = extractAddressParts(hotel.address ?? '')
  const titleParts = [name]

  if (locationLabel && !name.toLowerCase().includes(locationLabel.toLowerCase())) {
    titleParts.push(locationLabel)
  }

  if ((hotel.starRating ?? 0) > 0) {
    titleParts.push(`${hotel.starRating}★`)
  }

  return titleParts.join(', ')
}
