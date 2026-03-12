'use client'

import { useCallback, useEffect, useTransition } from 'react'
import { useRouter } from '@/i18n/routing'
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
import { parseHotelSlug } from '@/lib/search/hotel-slug'
import { buildDestinationSlug } from '@/lib/search/destination-slug'
import {
  buildRegionDestination,
  hasSameRegionIdentity,
  pickPreferredSegment,
  safeDecodeURIComponent,
} from '@/lib/search/region-destination'
import type { SupportedCurrency } from '@/lib/currency/constants'
import { useSelectedCurrency } from '@/lib/hooks/use-selected-currency'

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
  // Setters
  setDateRange: (range: DateRange) => void
  setOccupancy: (config: RoomOccupancyConfig) => void
  setSelectedDestination: (destination: SearchOption | null) => void
  setSearchWidgetTab: (tab: SearchWidgetTab) => void
  setSearchDialogOpen: (open: boolean) => void
  reset: () => void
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
  // Setters
  setDateRange: range => set({ dateRange: range }),
  setOccupancy: config => set({ occupancy: config }),
  setSelectedDestination: destination => set({ selectedDestination: destination }),
  setSearchWidgetTab: tab => set({ searchWidgetTab: tab }),
  setSearchDialogOpen: open => set({ searchDialogOpen: open }),
  reset: () =>
    set({
      dateRange: { checkIn: getDefaultCheckIn(), checkOut: getDefaultCheckOut() },
      occupancy: cloneOccupancy(DEFAULT_OCCUPANCY),
      selectedDestination: null,
      searchWidgetTab: null,
      searchDialogOpen: false,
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
    }

    if (rawGuests) {
      const guests = parseOccupancy(rawGuests)
      if (guests) {
        setOccupancy(guests)
      }
    }
  }, [searchParams, setDateRange, setOccupancy])
}

export const useSearch = (): SearchContextProps => {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const [isNavigationPending, startTransition] = useTransition()
  const selectedCurrency = useSelectedCurrency()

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
    reset,
  } = useSearchStore()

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
    () => {
      if (!selectedDestination) return

      const query = buildQueryString()
      const suffix = query ? `?${query}` : ''

      startTransition(() => {
        if (selectedDestination.type === 'hotel') {
          // Hotel search: /hotels/{slug}-{id}
          const slug = slugify(
            selectedDestination.name || selectedDestination.hid || selectedDestination.id
          )
          const slugWithId = `${slug}-${selectedDestination.hid}`
          router.push(`/hotels/${slugWithId}${suffix}`)
        } else if (selectedDestination.type === 'popular_destination') {
          // Popular destination search: /destination/{slug}-{uuid}
          const slug = buildDestinationSlug(
            selectedDestination.destinationLocalized,
            selectedDestination.id
          )
          router.push(`/destination/${slug}${suffix}`)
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
          router.push(
            `/country/${encodeURIComponent(countrySegment)}/${encodeURIComponent(regionSegment)}/${selectedDestination.id}${suffix}`
          )
        }
      })
    },
    [buildQueryString, router, selectedDestination, startTransition]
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

      startTransition(() => {
        router.push(`/hotels/${slugWithId}${suffix}`)
      })
    },
    [buildQueryString, router, startTransition]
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
