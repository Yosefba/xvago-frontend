import assert from 'node:assert/strict'
import test from 'node:test'
import { HttpError } from '@/lib/api/client'
import {
  buildCriteria,
  buildFilterChips,
  buildFilters,
  buildOptimisticSavedStaySnapshot,
  CHAT_ARTIFACT_PAGE_SIZE,
  coordinatesToPlaceId,
  getDateRangeSummary,
  getGuestCounts,
  getHotelImage,
  getNights,
  getReviewCount,
  getReviewLabelKey,
  getScore,
  hasNoRates,
  isPastDate,
  isValidCoordinate,
  normalizeHotel,
  readErrorCode,
  readOptionalBoolean,
  readOptionalString,
  readRefetchBody,
} from './model'
import type { HotelDto, TravelArtifactHotelSearch } from '@/types/searchResultDto'

const baseHotel = (overrides: Partial<HotelDto> = {}): HotelDto => ({
  id: 'id-1',
  hotelId: 'hid-1',
  supplierCode: 'liteapi',
  supplierHotelId: 'shid-1',
  rooms: [],
  images: [],
  ...overrides,
})

const baseArtifact = (
  overrides: Partial<TravelArtifactHotelSearch> = {}
): TravelArtifactHotelSearch =>
  ({
    id: 'artifact-1',
    kind: 'hotel_search',
    version: 1,
    title: 'Sample trip',
    criteria: {
      destination: { name: 'Lisbon', query: 'lisbon' },
      checkIn: '2026-06-10',
      checkOut: '2026-06-13',
      guests: [{ adults: 2, children: [] }],
      filters: {},
    },
    results: {
      total: 1,
      page: 1,
      pageSize: 5,
      totalPages: 1,
      hotels: [baseHotel()],
    },
    ...overrides,
  }) as TravelArtifactHotelSearch

const buildArtifact = (
  overrides: Partial<TravelArtifactHotelSearch> = {}
): TravelArtifactHotelSearch => baseArtifact(overrides)

test('normalizeHotel fills missing fields and stringifies ids', () => {
  const hotel = baseHotel({ rooms: undefined, images: undefined })
  const result = normalizeHotel(hotel)

  assert.equal(result.id, 'id-1')
  assert.equal(result.hotelId, 'hid-1')
  assert.equal(result.supplierHotelId, 'shid-1')
  assert.deepEqual(result.rooms, [])
  assert.deepEqual(result.images, [])
})

test('buildCriteria falls back to artifact title then empty string for destination', () => {
  const withoutDestination = buildArtifact({ criteria: { destination: {}, filters: {} } })
  assert.equal(buildCriteria(withoutDestination).destination, 'Sample trip')

  const withoutAnything = buildArtifact({
    title: undefined,
    criteria: { destination: {}, filters: {} },
  })
  assert.equal(buildCriteria(withoutAnything).destination, '')
})

test('buildCriteria defaults guests to 2 adults when missing', () => {
  const artifact = buildArtifact({ criteria: { destination: {}, filters: {} } })
  assert.deepEqual(buildCriteria(artifact).guests, [{ adults: 2, children: [] }])
})

test('buildCriteria parses freeCancellation flag from string', () => {
  const artifact = buildArtifact({
    criteria: { destination: {}, filters: { freeCancellation: 'true' } },
  })
  assert.equal(buildCriteria(artifact).freeCancellation, true)
})

test('buildFilters omits empty values and forwards freeCancellation as string', () => {
  const result = buildFilters({
    destination: 'Lisbon',
    checkIn: '',
    checkOut: '',
    guests: [{ adults: 2, children: [] }],
    minPrice: '100',
    maxPrice: '',
    freeCancellation: true,
  })
  assert.deepEqual(result, { minPrice: '100', freeCancellation: 'true' })
})

test('buildFilterChips returns translated labels only for active filters', () => {
  const t = (key: string, values?: Record<string, string | number | Date>) => {
    if (key === 'filters.minPrice') return `Min ${values?.value}`
    if (key === 'filters.maxPrice') return `Max ${values?.value}`
    if (key === 'filters.freeCancellation') return 'Free cancel'
    return key
  }
  const chips = buildFilterChips(
    {
      destination: 'Lisbon',
      checkIn: '',
      checkOut: '',
      guests: [{ adults: 2, children: [] }],
      minPrice: '50',
      maxPrice: '200',
      freeCancellation: true,
    },
    t
  )
  assert.deepEqual(chips, [
    { key: 'minPrice', label: 'Min 50' },
    { key: 'maxPrice', label: 'Max 200' },
    { key: 'freeCancellation', label: 'Free cancel' },
  ])
})

test('getGuestCounts sums adults and children across rooms', () => {
  assert.deepEqual(
    getGuestCounts([
      { adults: 2, children: [5, 7] },
      { adults: 1, children: [] },
    ]),
    { rooms: 2, guests: 5 }
  )
})

test('getGuestCounts always returns at least one room', () => {
  assert.deepEqual(getGuestCounts([]), { rooms: 1, guests: 0 })
})

test('isValidCoordinate accepts finite numbers and rejects partials', () => {
  assert.equal(isValidCoordinate({ latitude: 38.7, longitude: -9.1 }), true)
  assert.equal(isValidCoordinate({ latitude: 38.7 }), false)
  assert.equal(isValidCoordinate({ latitude: Number.NaN, longitude: 0 }), false)
  assert.equal(isValidCoordinate(undefined), false)
})

test('coordinatesToPlaceId formats latitude,longitude', () => {
  assert.equal(coordinatesToPlaceId({ latitude: 38.7, longitude: -9.1 }), '38.7,-9.1')
})

test('getNights returns 1 when dates are missing or invalid', () => {
  assert.equal(getNights('', ''), 1)
  assert.equal(getNights('not-a-date', '2026-06-13'), 1)
})

test('getNights counts full days between valid dates', () => {
  assert.equal(getNights('2026-06-10', '2026-06-13'), 3)
  assert.equal(getNights('2026-06-13', '2026-06-10'), 1) // clamps negative
})

test('getDateRangeSummary returns formatted range for valid dates', () => {
  const result = getDateRangeSummary('2026-06-10', '2026-06-13', 'en-US')
  assert.match(result, /\d+ - \w+/)
  assert.notEqual(result, '')
})

test('getDateRangeSummary returns empty string for invalid input', () => {
  assert.equal(getDateRangeSummary('', '', 'en-US'), '')
})

test('getHotelImage prefers mainImageUrl and rewrites the size token', () => {
  const a = getHotelImage(baseHotel({ mainImageUrl: 'https://x/{size}/a.jpg' }))
  assert.equal(a, 'https://x/640x400/a.jpg')
  const b = getHotelImage(baseHotel({ images: ['https://y/{size}/b.jpg'] }))
  assert.equal(b, 'https://y/640x400/b.jpg')
  assert.equal(getHotelImage(baseHotel({ images: [] })), null)
})

test('getReviewCount returns the count only when positive', () => {
  assert.equal(getReviewCount(baseHotel({ reviewCount: 42 })), 42)
  assert.equal(getReviewCount(baseHotel({ reviewCount: 0 })), null)
  assert.equal(getReviewCount(baseHotel({ reviewCount: undefined })), null)
})

test('getScore reads from reviewRating or fallback fields', () => {
  assert.equal(getScore(baseHotel({ reviewRating: 8.4 })), 8.4)
  const fallbackHotel = { ...baseHotel(), rating: 7.5 } as HotelDto & { rating: number }
  assert.equal(getScore(fallbackHotel), 7.5)
  assert.equal(getScore(baseHotel()), null)
})

test('hasNoRates flags no_rates availability and empty rooms', () => {
  assert.equal(hasNoRates(baseHotel({ availabilityStatus: 'no_rates' })), true)
  assert.equal(hasNoRates(baseHotel({ rooms: [] })), true)
  assert.equal(hasNoRates(baseHotel({ rooms: [{ name: 'Deluxe' } as never] })), false)
})

test('buildOptimisticSavedStaySnapshot prefers room board name and falls back to code', () => {
  const withName = buildOptimisticSavedStaySnapshot(
    baseHotel({ name: 'Hotel A', rooms: [{ board: { name: 'Breakfast' } } as never] })
  )
  assert.equal(withName.boardName, 'Breakfast')

  const withCode = buildOptimisticSavedStaySnapshot(
    baseHotel({ name: 'Hotel A', rooms: [{ board: { code: 'BB' } } as never] })
  )
  assert.equal(withCode.boardName, 'BB')

  const noBoard = buildOptimisticSavedStaySnapshot(baseHotel({ name: 'Hotel A' }))
  assert.equal(noBoard.boardName, undefined)
})

test('buildOptimisticSavedStaySnapshot captures minRate and freeCancellation precedence', () => {
  const snap = buildOptimisticSavedStaySnapshot(
    baseHotel({
      name: 'Hotel A',
      minRate: { amount: 123, currency: 'EUR' },
      freeCancellation: true,
    })
  )
  assert.equal(snap.freeCancellation, true)
  assert.equal(snap.lastSeenRate?.amount, 123)
  assert.equal(snap.lastSeenRate?.currency, 'EUR')
  assert.match(snap.lastSeenRate?.capturedAt ?? '', /^\d{4}-\d{2}-\d{2}T/)
})

test('readRefetchBody returns the action body or empty object', () => {
  assert.deepEqual(readRefetchBody(buildArtifact()), {})
  const withBody = buildArtifact({
    actions: {
      refetch: { method: 'POST', endpoint: '/refetch', body: { foo: 'bar' } },
    },
  })
  assert.deepEqual(readRefetchBody(withBody), { foo: 'bar' })
})

test('readErrorCode extracts code/error from HttpError data', () => {
  const error = new HttpError(400, 'Bad Request', { error: { code: 'INVALID', message: 'Bad Request' } })
  assert.equal(readErrorCode(error), 'INVALID')

  const fallback = new HttpError(400, 'Bad', { error: 'OOPS' })
  assert.equal(readErrorCode(fallback), 'OOPS')

  const plain = new Error('boom')
  assert.equal(readErrorCode(plain), null)
})

test('readOptionalString and readOptionalBoolean narrow correctly', () => {
  assert.equal(readOptionalString('hi'), 'hi')
  assert.equal(readOptionalString(''), undefined)
  assert.equal(readOptionalString(42), undefined)

  assert.equal(readOptionalBoolean(true), true)
  assert.equal(readOptionalBoolean(false), false)
  assert.equal(readOptionalBoolean('true'), undefined)
})

test('getReviewLabelKey maps scores to buckets', () => {
  assert.equal(getReviewLabelKey(9.5), 'reviewLabels.wonderful')
  assert.equal(getReviewLabelKey(8.2), 'reviewLabels.fabulous')
  assert.equal(getReviewLabelKey(7.1), 'reviewLabels.veryGood')
  assert.equal(getReviewLabelKey(5.0), 'reviewLabels.good')
})

test('isPastDate returns true for dates before today and false otherwise', () => {
  assert.equal(isPastDate('1999-01-01'), true)
  assert.equal(isPastDate(''), false)
  const futureYear = new Date().getFullYear() + 5
  assert.equal(isPastDate(`${futureYear}-01-01`), false)
})

test('CHAT_ARTIFACT_PAGE_SIZE is exported and positive', () => {
  assert.ok(CHAT_ARTIFACT_PAGE_SIZE > 0)
})
