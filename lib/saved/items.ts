import type {
  SavedAttractionSnapshot,
  SavedCollection,
  SavedItem,
  SavedItemSnapshot,
  SavedStaySnapshot,
} from '@/lib/api/saved'
import { ensureValidDateRange, formatDate } from '@/lib/search/dates'
import { buildExternalStaysUrl } from '@/lib/search/external-stays-url'
import { DEFAULT_OCCUPANCY } from '@/lib/search/occupancy'
import type { HotelDto, ThingsToDoArtifactAttraction } from '@/types/searchResultDto'

const hotelLocationToPlaceId = (location?: {
  latitude?: number
  longitude?: number
}): string | undefined => {
  if (typeof location?.latitude !== 'number' || !Number.isFinite(location.latitude)) {
    return undefined
  }
  if (typeof location?.longitude !== 'number' || !Number.isFinite(location.longitude)) {
    return undefined
  }
  return `${location.latitude},${location.longitude}`
}

export const SAVED_ITEMS_ENABLED = process.env.NEXT_PUBLIC_SAVED_ITEMS_ENABLED === 'true'

export function buildStayCanonicalKey(supplierCode: string, supplierHotelId: string): string {
  return `stay:${supplierCode}:${supplierHotelId}`
}

export function buildAttractionCanonicalKey(placeId: string): string {
  return `attraction:${placeId}`
}

export function parseStayCanonicalKey(
  canonicalKey: string
): { supplierCode: string; supplierHotelId: string } | null {
  if (!canonicalKey.startsWith('stay:')) return null
  const segments = canonicalKey.split(':')
  if (segments.length < 3) return null
  return {
    supplierCode: segments[1] ?? '',
    supplierHotelId: segments.slice(2).join(':'),
  }
}

export function parseAttractionCanonicalKey(canonicalKey: string): string | null {
  if (!canonicalKey.startsWith('attraction:')) return null
  const placeId = canonicalKey.slice('attraction:'.length)
  return placeId.length > 0 ? placeId : null
}

export function buildSavedStayExternalUrl(item: SavedItem, locale: string): string | null {
  if (item.snapshot.kind !== 'stay') return null

  const parsed = parseStayCanonicalKey(item.canonicalKey)
  const hotelId = item.snapshot.hotelId ?? parsed?.supplierHotelId
  if (!hotelId) return null

  const range = ensureValidDateRange(new Date(), null)

  return buildExternalStaysUrl({
    target: {
      placeId: item.snapshot.placeId ?? '',
      name: item.snapshot.locationLabel ?? item.snapshot.title,
    },
    checkIn: formatDate(range.checkIn),
    checkOut: formatDate(range.checkOut),
    occupancy: DEFAULT_OCCUPANCY,
    language: locale,
    currency: item.snapshot.lastSeenRate?.currency ?? 'EUR',
    hotelId,
  })
}

export function buildSavedAttractionHref(item: SavedItem): string | null {
  if (item.snapshot.kind !== 'attraction') return null
  if (item.sourceChatId) return `/chats/${item.sourceChatId}`
  return null
}

export function buildSavedItemHref(item: SavedItem): string | null {
  if (item.kind === 'attraction') return buildSavedAttractionHref(item)
  return null
}

export function buildOptimisticSavedStaySnapshot(hotel: HotelDto): SavedStaySnapshot {
  const firstRoom = hotel.rooms?.[0]
  const boardName = firstRoom?.board?.name ?? firstRoom?.board?.code
  const imageUrl = (hotel.mainImageUrl ?? hotel.images?.[0])?.replace('{size}', '640x400')

  const placeId = hotelLocationToPlaceId(hotel.location)

  return {
    version: 1,
    kind: 'stay',
    title: hotel.name?.trim() || hotel.hotelId,
    hotelId: hotel.hotelId,
    ...(placeId ? { placeId } : {}),
    ...(hotel.address ? { address: hotel.address, locationLabel: hotel.address } : {}),
    ...(imageUrl ? { imageUrl } : {}),
    ...(typeof hotel.starRating === 'number' ? { starRating: hotel.starRating } : {}),
    ...(typeof hotel.reviewRating === 'number' ? { reviewRating: hotel.reviewRating } : {}),
    ...(typeof hotel.reviewCount === 'number' ? { reviewCount: hotel.reviewCount } : {}),
    ...(boardName ? { boardName } : {}),
    ...(typeof hotel.freeCancellation === 'boolean'
      ? { freeCancellation: hotel.freeCancellation }
      : {}),
    ...(hotel.minRate
      ? {
          lastSeenRate: {
            amount: hotel.minRate.amount,
            currency: hotel.minRate.currency,
            capturedAt: new Date().toISOString(),
          },
        }
      : {}),
  }
}

export function buildOptimisticSavedAttractionSnapshot(
  attraction: ThingsToDoArtifactAttraction
): SavedAttractionSnapshot {
  return {
    version: 1,
    kind: 'attraction',
    title: attraction.title,
    ...(attraction.subtitle ? { subtitle: attraction.subtitle } : {}),
    ...(attraction.locationLabel ? { locationLabel: attraction.locationLabel } : {}),
    ...(attraction.image?.url ? { imageUrl: attraction.image.url } : {}),
    ...(typeof attraction.rating === 'number' ? { rating: attraction.rating } : {}),
    ...(typeof attraction.reviewCount === 'number' ? { reviewCount: attraction.reviewCount } : {}),
    ...(typeof attraction.lowestPrice === 'number' ? { lowestPrice: attraction.lowestPrice } : {}),
    ...(attraction.currencyCode ? { currencyCode: attraction.currencyCode } : {}),
    ...(typeof attraction.productCount === 'number'
      ? { productCount: attraction.productCount }
      : {}),
    ...(attraction.kind ? { attractionKind: attraction.kind } : {}),
  }
}

export function buildOptimisticSavedItem(params: {
  canonicalKey: string
  sourceArtifactId: string
  snapshot: SavedItemSnapshot
}): SavedItem {
  return {
    id: `optimistic:${params.canonicalKey}`,
    kind: params.snapshot.kind,
    canonicalKey: params.canonicalKey,
    sourceKind: 'chat_artifact',
    sourceChatId: null,
    sourceRunId: null,
    sourceArtifactId: params.sourceArtifactId,
    snapshot: params.snapshot,
    collectionIds: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export function upsertSavedItemCache(
  current: Record<string, SavedItem>,
  item: SavedItem
): Record<string, SavedItem> {
  return {
    ...current,
    [item.canonicalKey]: item,
  }
}

export function removeSavedItemFromCache(
  current: Record<string, SavedItem>,
  canonicalKey: string
): Record<string, SavedItem> {
  if (!(canonicalKey in current)) {
    return current
  }

  const next = { ...current }
  delete next[canonicalKey]
  return next
}

export function updateSavedItemCollections(
  current: Record<string, SavedItem>,
  itemId: string,
  update: (collectionIds: string[]) => string[]
): Record<string, SavedItem> {
  const item = Object.values(current).find(entry => entry.id === itemId)
  if (!item) return current

  return {
    ...current,
    [item.canonicalKey]: {
      ...item,
      collectionIds: update(item.collectionIds),
    },
  }
}

export function sortCollections(collections: SavedCollection[]): SavedCollection[] {
  return [...collections].sort((left, right) => {
    return left.createdAt.localeCompare(right.createdAt)
  })
}
