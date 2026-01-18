'use client'

import { ReactNode, useCallback, useEffect, useTransition } from 'react'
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

interface SearchOptions {
  useCSR?: boolean
}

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
  performSearch: (options?: SearchOptions) => void
  navigateToHotel: (hotelId: string | number, hotelName: string, options?: SearchOptions) => void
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

  useSyncFromUrl()

  const locale = (params?.locale as string) || 'en'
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
    if (regionId && regionName) {
      setSelectedDestination({
        id: regionId,
        name: decodeURIComponent(regionName),
        type: 'destination',
        country_name: countryName ? decodeURIComponent(countryName) : '',
        country_code: '',
      })
      return
    }

    const { id: parsedHotelId, nameFromSlug } = parseHotelSlug(hotelId)
    const hotelNameParam = searchParams?.get('hotelName')

    if (parsedHotelId) {
      setSelectedDestination({
        id: parsedHotelId,
        hid: parsedHotelId,
        name: hotelNameParam
          ? decodeURIComponent(hotelNameParam)
          : nameFromSlug
            ? decodeURIComponent(nameFromSlug)
            : decodeURIComponent(parsedHotelId),
        region_id: '',
        regionName: '',
        type: 'hotel',
      })
    }
  }, [countryName, hotelId, regionId, regionName, searchParams, setSelectedDestination])

  /**
   * Navigate to search results page
   * @param options.useCSR - If true, navigates to CSR route (/s/) for interactive search
   */
  const performSearch = useCallback(
    (options?: SearchOptions) => {
      if (!selectedDestination) return

      const query = buildQueryString()
      const suffix = query ? `?${query}` : ''
      const routePrefix = options?.useCSR ? '/s' : ''

      startTransition(() => {
        if (selectedDestination.type === 'hotel') {
          // Hotel search: /hotels/{slug}-{id}
          const slug = slugify(
            selectedDestination.name || selectedDestination.hid || selectedDestination.id
          )
          const slugWithId = `${slug}-${selectedDestination.hid}`
          router.push(`${routePrefix}/hotels/${slugWithId}${suffix}`)
        } else if (selectedDestination.type === 'popular_destination') {
          // Popular destination search: /destination/{slug}-{uuid}
          const slug = buildDestinationSlug(
            selectedDestination.destinationLocalized,
            selectedDestination.id
          )
          router.push(`${routePrefix}/destination/${slug}${suffix}`)
        } else {
          // Region search: /country/{countryName}/{regionName}/{regionId}
          router.push(
            `${routePrefix}/country/${selectedDestination.country_name}/${encodeURI(selectedDestination.name)}/${selectedDestination.id}${suffix}`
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
   * @param options.useCSR - If true, navigates to CSR route (/s/) for interactive navigation
   */
  const navigateToHotel = useCallback(
    (hotelId: string | number, hotelName: string, options?: SearchOptions) => {
      const query = buildQueryString()
      const suffix = query ? `?${query}` : ''
      const routePrefix = options?.useCSR ? '/s' : ''
      const slug = slugify(hotelName || `${hotelId}`)
      const slugWithId = `${slug}-${hotelId}`

      startTransition(() => {
        router.push(`${routePrefix}/hotels/${slugWithId}${suffix}`)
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

// Legacy exports for backward compatibility
export {
  parseOccupancy as parseGuests,
  serializeOccupancy as serializeGuests,
} from '@/lib/search/occupancy'
