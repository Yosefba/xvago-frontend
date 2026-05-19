'use client'

import { useCallback, useEffect, useMemo, useTransition } from 'react'
import { usePathname, useRouter } from '@/i18n/routing'
import { useParams, useSearchParams } from 'next/navigation'
import { create } from 'zustand'
import { slugify } from '@/lib/slugify'
import type { RoomOccupancyConfig } from '@/types/general'
import type { SearchOption } from '@/types/search'
import {
  formatDate,
  parseDate,
  getDefaultCheckIn,
  getDefaultCheckOut,
  ensureValidDateRange,
  type DateRange,
} from '@/lib/search/dates'
import {
  parseOccupancy,
  serializeOccupancy,
  DEFAULT_OCCUPANCY,
  cloneOccupancy,
} from '@/lib/search/occupancy'
import { buildExternalStaysUrl, getExternalStaysRedirectPath } from '@/lib/search/external-stays-url'
import { parseHotelSlug } from '@/lib/search/hotel-slug'
import { buildDestinationSlug, parseDestinationSlug } from '@/lib/search/destination-slug'
import {
  buildRegionDestination,
  hasSameRegionIdentity,
  pickPreferredSegment,
  safeDecodeURIComponent,
} from '@/lib/search/region-destination'
import type { SupportedCurrency } from '@/lib/currency/constants'
import { useSelectedCurrency } from '@/lib/hooks/use-selected-currency'
import { getDestinationCoordinates } from '@/lib/api/destinations'
import { useLiteApiSso } from '@/hooks/useLiteApiSso'

// Search widget tab: 0=destination, 1=dates, 2=guests, null=closed
type SearchWidgetTab = 0 | 1 | 2 | null

interface SearchContextProps {
  // Search data
  dateRange: DateRange
  setDateRange: (range: DateRange) => void
  occupancy: RoomOccupancyConfig
  setOccupancy: (config: RoomOccupancyConfig) => void
  selectedDestination: SearchOption | null
  setSelectedDestination: (destination: SearchOption | null) => void
  selectedCurrency: SupportedCurrency
  // Widget UI state (shared between desktop/mobile)
  searchWidgetTab: SearchWidgetTab
  setSearchWidgetTab: (tab: SearchWidgetTab) => void
  searchDialogOpen: boolean
  setSearchDialogOpen: (open: boolean) => void
  // Navigation
  isNavigationPending: boolean
  getCheckInString: () => string
  getCheckOutString: () => string
  resetSearch: () => void
  performSearch: () => void
  navigateToHotel: (hotelId: string | number, hotelName: string) => void
  updateSearchParams: (params: { dateRange?: DateRange; occupancy?: RoomOccupancyConfig }) => void
}

type SearchState = {
  // Search data
  dateRange: DateRange
  occupancy: RoomOccupancyConfig
  selectedDestination: SearchOption | null
  // Widget UI state
  searchWidgetTab: SearchWidgetTab
  searchDialogOpen: boolean
  pendingSearchHref: string | null
  // Setters
  setDateRange: (range: DateRange) => void
  setOccupancy: (config: RoomOccupancyConfig) => void
  setSelectedDestination: (destination: SearchOption | null) => void
  setSearchWidgetTab: (tab: SearchWidgetTab) => void
  setSearchDialogOpen: (open: boolean) => void
  setPendingSearchHref: (href: string | null) => void
  reset: () => void
}

type SearchRouteIdentity =
  | { type: 'hotel'; id: string }
  | { type: 'destination'; id: string }
  | { type: 'region'; id: string }
  | null

const buildComparableHref = (
  pathname: string,
  query?: string | URLSearchParams | null
): string => {
  const normalizedPath = pathname || '/'
  const params =
    typeof query === 'string'
      ? new URLSearchParams(query.startsWith('?') ? query.slice(1) : query)
      : new URLSearchParams(query?.toString() ?? '')

  const sortedEntries = Array.from(params.entries()).sort(([leftKey, leftValue], [rightKey, rightValue]) => {
    if (leftKey === rightKey) {
      return leftValue.localeCompare(rightValue)
    }

    return leftKey.localeCompare(rightKey)
  })

  const normalizedQuery = new URLSearchParams()
  sortedEntries.forEach(([key, value]) => normalizedQuery.append(key, value))

  const queryString = normalizedQuery.toString()
  return queryString ? `${normalizedPath}?${queryString}` : normalizedPath
}

const splitComparableHref = (href: string): { pathname: string; searchParams: URLSearchParams } => {
  const [rawPathname, rawQuery = ''] = href.split('?')

  return {
    pathname: rawPathname || '/',
    searchParams: new URLSearchParams(rawQuery),
  }
}

const getRouteIdentity = (pathname: string): SearchRouteIdentity => {
  if (pathname.startsWith('/hotels/')) {
    const hotelSegment = pathname.slice('/hotels/'.length)
    const { id } = parseHotelSlug(hotelSegment)

    return id ? { type: 'hotel', id: String(id) } : null
  }

  if (pathname.startsWith('/destination/')) {
    const destinationSegment = pathname.slice('/destination/'.length)
    const { id } = parseDestinationSlug(destinationSegment)

    return id ? { type: 'destination', id: String(id) } : null
  }

  const regionMatch = pathname.match(/^\/country\/[^/]+\/[^/]+\/([^/?#]+)$/)
  if (regionMatch?.[1]) {
    return { type: 'region', id: regionMatch[1] }
  }

  return null
}

const REQUESTED_SEARCH_PARAM_KEYS = ['checkIn', 'checkOut', 'guests'] as const
type ExternalHotelSearchTarget = {
  placeId: string
  name: string
  placeTypes?: string[]
}

const buildExternalHotelSearchUrl = ({
  target,
  dateRange,
  occupancy,
  language,
  currency,
}: {
  target: ExternalHotelSearchTarget
  dateRange: DateRange
  occupancy: RoomOccupancyConfig
  language: string
  currency: SupportedCurrency
}): string => {
  return buildExternalStaysUrl({
    target,
    checkIn: dateRange.checkIn,
    checkOut: dateRange.checkOut,
    occupancy,
    language,
    currency,
  })
}

const buildPopularDestinationFallbackHref = (
  destination: Extract<SearchOption, { type: 'popular_destination' }>,
  suffix: string
): string => {
  const slug = buildDestinationSlug(destination.destinationLocalized, destination.id)
  return `/destination/${slug}${suffix}`
}

const hasMatchingRequestedSearchParams = (
  currentSearchParams: URLSearchParams,
  requestedSearchParams: URLSearchParams
): boolean =>
  REQUESTED_SEARCH_PARAM_KEYS.every(key => {
    const requestedValue = requestedSearchParams.get(key)

    if (requestedValue === null) {
      return currentSearchParams.get(key) === null
    }

    return currentSearchParams.get(key) === requestedValue
  })

const matchesPendingSearchTarget = (
  currentHref: string,
  pendingSearchHref: string
): boolean => {
  if (currentHref === pendingSearchHref) {
    return true
  }

  const current = splitComparableHref(currentHref)
  const pending = splitComparableHref(pendingSearchHref)
  const currentIdentity = getRouteIdentity(current.pathname)
  const pendingIdentity = getRouteIdentity(pending.pathname)

  if (!currentIdentity || !pendingIdentity) {
    return false
  }

  if (
    currentIdentity.type !== pendingIdentity.type ||
    currentIdentity.id !== pendingIdentity.id
  ) {
    return false
  }

  return hasMatchingRequestedSearchParams(current.searchParams, pending.searchParams)
}

const useSearchStore = create<SearchState>(set => ({
  // Initial state
  dateRange: {
    checkIn: getDefaultCheckIn(),
    checkOut: getDefaultCheckOut(),
  },
  occupancy: cloneOccupancy(DEFAULT_OCCUPANCY),
  selectedDestination: null,
  searchWidgetTab: null,
  searchDialogOpen: false,
  pendingSearchHref: null,
  // Setters
  setDateRange: range => set({ dateRange: range }),
  setOccupancy: config => set({ occupancy: config }),
  setSelectedDestination: destination => set({ selectedDestination: destination }),
  setSearchWidgetTab: tab => set({ searchWidgetTab: tab }),
  setSearchDialogOpen: open => set({ searchDialogOpen: open }),
  setPendingSearchHref: href => set({ pendingSearchHref: href }),
  reset: () =>
    set({
      dateRange: { checkIn: getDefaultCheckIn(), checkOut: getDefaultCheckOut() },
      occupancy: cloneOccupancy(DEFAULT_OCCUPANCY),
      selectedDestination: null,
      searchWidgetTab: null,
      searchDialogOpen: false,
      pendingSearchHref: null,
    }),
}))

const useSyncFromUrl = () => {
  const searchParams = useSearchParams()
  const setDateRange = useSearchStore(state => state.setDateRange)
  const setOccupancy = useSearchStore(state => state.setOccupancy)

  useEffect(() => {
    const rawCheckIn = searchParams?.get('checkIn')
    const rawCheckOut = searchParams?.get('checkOut')
    const rawGuests = searchParams?.get('guests')

    if (rawCheckIn || rawCheckOut) {
      const range = ensureValidDateRange(parseDate(rawCheckIn), parseDate(rawCheckOut))
      setDateRange(range)
    } else {
      setDateRange({
        checkIn: getDefaultCheckIn(),
        checkOut: getDefaultCheckOut(),
      })
    }

    if (rawGuests) {
      const guests = parseOccupancy(rawGuests)
      if (guests) {
        setOccupancy(guests)
      } else {
        setOccupancy(cloneOccupancy(DEFAULT_OCCUPANCY))
      }
    } else {
      setOccupancy(cloneOccupancy(DEFAULT_OCCUPANCY))
    }
  }, [searchParams, setDateRange, setOccupancy])
}

export const useSearch = (): SearchContextProps => {
  const router = useRouter()
  const pathname = usePathname()
  const params = useParams()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()
  const selectedCurrency = useSelectedCurrency()
  const { loading: liteApiSsoLoading, startLiteApiSso } = useLiteApiSso()

  useSyncFromUrl()

  const countryName = params?.countryName as string | undefined
  const regionName = params?.regionName as string | undefined
  const regionId = params?.regionId as string | undefined
  const hotelId = params?.hotelId as string | undefined

  const {
    dateRange,
    setDateRange,
    occupancy,
    setOccupancy,
    selectedDestination,
    setSelectedDestination,
    searchWidgetTab,
    setSearchWidgetTab,
    searchDialogOpen,
    setSearchDialogOpen,
    pendingSearchHref,
    setPendingSearchHref,
    reset,
  } = useSearchStore()

  const currentHref = useMemo(
    () => buildComparableHref(pathname || '/', searchParams),
    [pathname, searchParams]
  )
  const isNavigationPending = pendingSearchHref !== null || liteApiSsoLoading

  const getCheckInString = useCallback(
    (): string => formatDate(dateRange.checkIn),
    [dateRange.checkIn]
  )
  const getCheckOutString = useCallback(
    (): string => formatDate(dateRange.checkOut),
    [dateRange.checkOut]
  )

  const buildQueryString = useCallback(() => {
    const query = new URLSearchParams()
    const checkIn = getCheckInString()
    const checkOut = getCheckOutString()

    if (checkIn) query.set('checkIn', checkIn)
    if (checkOut) query.set('checkOut', checkOut)

    const guestsParam = serializeOccupancy(occupancy)
    if (guestsParam) query.set('guests', guestsParam)

    return query.toString()
  }, [getCheckInString, getCheckOutString, occupancy])

  useEffect(() => {
    if (!pendingSearchHref) return

    if (matchesPendingSearchTarget(currentHref, pendingSearchHref)) {
      setPendingSearchHref(null)
    }
  }, [currentHref, pendingSearchHref, setPendingSearchHref])

  // Sync destination from URL params
  useEffect(() => {
    const currentSelectedDestination = useSearchStore.getState().selectedDestination

    if (regionId && regionName) {
      const decodedRegionSegment = safeDecodeURIComponent(regionName) || regionName
      const decodedCountrySegment = safeDecodeURIComponent(countryName) || countryName || ''

      if (
        !hasSameRegionIdentity(currentSelectedDestination, {
          id: regionId,
          countrySegment: decodedCountrySegment,
          regionSegment: decodedRegionSegment,
        })
      ) {
        setSelectedDestination(
          buildRegionDestination({
            id: regionId,
            name: decodedRegionSegment,
            countryName: decodedCountrySegment,
            canonicalCountrySegment: decodedCountrySegment,
            canonicalRegionSegment: decodedRegionSegment,
          })
        )
      }

      return
    }

    const { id: parsedHotelId, nameFromSlug } = parseHotelSlug(hotelId)
    const hotelNameParam = searchParams?.get('hotelName')

    if (parsedHotelId) {
      const decodedHotelNameParam = hotelNameParam
        ? safeDecodeURIComponent(hotelNameParam)
        : undefined
      const decodedHotelNameFromSlug = nameFromSlug
        ? safeDecodeURIComponent(nameFromSlug)
        : undefined
      const normalizedSlugHotelName =
        decodedHotelNameFromSlug && decodedHotelNameFromSlug !== String(parsedHotelId)
          ? decodedHotelNameFromSlug
          : undefined
      const currentSelectedHotelId =
        currentSelectedDestination?.type === 'hotel'
          ? String(currentSelectedDestination.hid ?? currentSelectedDestination.id)
          : null
      const currentSelectedHotelName =
        currentSelectedDestination?.type === 'hotel'
          ? safeDecodeURIComponent(currentSelectedDestination.name)
          : ''
      const isSameHotelSelected = currentSelectedHotelId === String(parsedHotelId)
      const canReuseCurrentHotelName =
        isSameHotelSelected &&
        Boolean(currentSelectedHotelName) &&
        currentSelectedHotelName !== String(parsedHotelId)
      const nextHotelName =
        decodedHotelNameParam ||
        (canReuseCurrentHotelName ? currentSelectedHotelName : normalizedSlugHotelName || '')
      const shouldRefreshHotelSelection =
        !isSameHotelSelected ||
        (Boolean(nextHotelName) && currentSelectedHotelName !== nextHotelName)

      if (shouldRefreshHotelSelection) {
        setSelectedDestination({
          id: parsedHotelId,
          hid: parsedHotelId,
          name: nextHotelName,
          region_id: '',
          regionName: '',
          type: 'hotel',
        })
      }
    }
  }, [
    countryName,
    hotelId,
    regionId,
    regionName,
    searchParams,
    setSelectedDestination,
  ])

  /**
   * Navigate to search results page
   */
  const performSearch = useCallback(
    async () => {
      if (!selectedDestination) return

      const query = buildQueryString()
      const suffix = query ? `?${query}` : ''
      let nextHref = ''
      const language = String(params?.locale ?? 'en')

      if (selectedDestination.type === 'google_place') {
        const staysUrl = buildExternalHotelSearchUrl({
          target: selectedDestination,
          dateRange,
          occupancy,
          language,
          currency: selectedCurrency,
        })
        void startLiteApiSso(getExternalStaysRedirectPath(staysUrl), { fallbackUrl: staysUrl })
        return
      } else if (selectedDestination.type === 'hotel') {
        // Hotel search: /hotels/{slug}-{id}
        const slug = slugify(selectedDestination.name || selectedDestination.hid || selectedDestination.id)
        const slugWithId = `${slug}-${selectedDestination.hid}`
        nextHref = `/hotels/${slugWithId}${suffix}`
      } else if (selectedDestination.type === 'popular_destination') {
        const fallbackHref = buildPopularDestinationFallbackHref(selectedDestination, suffix)

        setPendingSearchHref(`external:${selectedDestination.id}`)

        try {
          const coordinates = await getDestinationCoordinates(
            {
              id: selectedDestination.id,
              destination: selectedDestination.destination,
              destinationLocalized: selectedDestination.destinationLocalized,
            },
            language
          )
          const latitude = Number(coordinates.latitude)
          const longitude = Number(coordinates.longitude)

          if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
            const staysUrl = buildExternalHotelSearchUrl({
              target: {
                placeId: `${latitude},${longitude}`,
                name:
                  coordinates.destinationLocalized ||
                  selectedDestination.destinationLocalized ||
                  coordinates.destination ||
                  selectedDestination.destination,
              },
              dateRange,
              occupancy,
              language,
              currency: selectedCurrency,
            })
            setPendingSearchHref(null)
            void startLiteApiSso(getExternalStaysRedirectPath(staysUrl), { fallbackUrl: staysUrl })
            return
          }
        } catch (error) {
          console.error('Failed to resolve popular destination coordinates:', error)
        }

        setPendingSearchHref(null)
        nextHref = fallbackHref
      } else {
        // Region search: /country/{countrySegment}/{regionSegment}/{regionId}
        const countrySegment = pickPreferredSegment(
          selectedDestination.canonicalCountrySegment,
          selectedDestination.countryNameLocalized,
          selectedDestination.country_name,
          selectedDestination.name,
          selectedDestination.id
        )
        const regionSegment = pickPreferredSegment(
          selectedDestination.canonicalRegionSegment,
          selectedDestination.regionNameLocalized,
          selectedDestination.name,
          selectedDestination.id
        )
        nextHref = `/country/${encodeURIComponent(countrySegment)}/${encodeURIComponent(regionSegment)}/${selectedDestination.id}${suffix}`
      }

      const comparableNextHref = buildComparableHref(nextHref.split('?')[0] || '/', nextHref.split('?')[1])
      if (comparableNextHref === currentHref) {
        setPendingSearchHref(null)
        return
      }

      setPendingSearchHref(comparableNextHref)
      startTransition(() => {
        router.push(nextHref)
      })
    },
    [
      buildQueryString,
      currentHref,
      dateRange,
      occupancy,
      params?.locale,
      router,
      selectedCurrency,
      selectedDestination,
      setPendingSearchHref,
      startLiteApiSso,
      startTransition,
    ]
  )

  /**
   * Navigate directly to a hotel page
   * @param hotelId - Hotel ID
   * @param hotelName - Hotel name for URL slug
   */
  const navigateToHotel = useCallback(
    (hotelId: string | number, hotelName: string) => {
      const query = buildQueryString()
      const suffix = query ? `?${query}` : ''
      const slug = slugify(hotelName || `${hotelId}`)
      const slugWithId = `${slug}-${hotelId}`
      const nextHref = `/hotels/${slugWithId}${suffix}`
      const comparableNextHref = buildComparableHref(nextHref.split('?')[0] || '/', nextHref.split('?')[1])

      if (comparableNextHref === currentHref) {
        setPendingSearchHref(null)
        return
      }

      setPendingSearchHref(comparableNextHref)
      startTransition(() => {
        router.push(nextHref)
      })
    },
    [buildQueryString, currentHref, router, setPendingSearchHref, startTransition]
  )

  const updateSearchParams = useCallback(
    (newParams: { dateRange?: DateRange; occupancy?: RoomOccupancyConfig }) => {
      if (newParams.dateRange !== undefined) {
        setDateRange(newParams.dateRange)
      }
      if (newParams.occupancy !== undefined) {
        setOccupancy(newParams.occupancy)
      }
    },
    [setDateRange, setOccupancy]
  )

  return {
    // Search data
    dateRange,
    setDateRange,
    occupancy,
    setOccupancy,
    selectedDestination,
    setSelectedDestination,
    selectedCurrency,
    // Widget UI state
    searchWidgetTab,
    setSearchWidgetTab,
    searchDialogOpen,
    setSearchDialogOpen,
    // Navigation
    isNavigationPending,
    getCheckInString,
    getCheckOutString,
    resetSearch: reset,
    performSearch,
    navigateToHotel,
    updateSearchParams,
  }
}
