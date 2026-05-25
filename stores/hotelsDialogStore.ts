'use client'

import { create } from 'zustand'
import { getSearchPage } from '@/lib/api/hotels'
import type { HotelFilters, SearchResultDto, AvailableFilters } from '@/lib/api/hotels'
import type { SearchResultChatDto } from '@/types/searchResultDto'
import {
  readHotelsDialogRouteState,
  pushHotelsDialogState,
  replaceHotelsDialogState,
} from '@/lib/dialog/hotelsDialogUrlState'
import {
  CLOSED_HOTELS_DIALOG_ROUTE,
  getClosedRoute,
  getDetailRoute,
  getFallbackBackRoute,
  getPaymentRoute,
  getRouteMessageId,
  isRouteOpen,
  isSameRoute,
  openFromMessage as openRouteFromMessage,
} from '@/lib/dialog/hotelsDialogTransitions'
import type {
  DialogSessionsByType,
  HotelsDialogRoute,
  HotelsDialogSessionState,
  OpenHotelsDialogPayload,
} from '@/lib/dialog/hotelsDialogTypes'

const EMPTY_FILTERS_KEY = '{}'

const serializeFilters = (filters: HotelFilters) => JSON.stringify(filters)

const buildInitialFilters = (metadata: SearchResultChatDto['metadata']): HotelFilters => {
  const applied = metadata.appliedFilters || {}
  const filters: HotelFilters = {}

  if (applied.starRatings && applied.starRatings.length > 0) {
    filters.starRatings = applied.starRatings.join(',')
  }

  if (applied.priceRange) {
    if (applied.priceRange.min !== undefined) {
      filters.minPrice = String(applied.priceRange.min)
    }
    if (applied.priceRange.max !== undefined) {
      filters.maxPrice = String(applied.priceRange.max)
    }
  }

  if (applied.freeCancellation) {
    filters.freeCancellation = 'true'
  }

  if (applied.mealPlans && applied.mealPlans.length > 0) {
    filters.mealPlans = applied.mealPlans.join(',')
  }

  if (applied.features && applied.features.length > 0) {
    filters.features = applied.features.join(',')
  }

  return filters
}

function createSession(payload: OpenHotelsDialogPayload): HotelsDialogSessionState {
  const initialFilters = buildInitialFilters(payload.metadata)
  const hasInitialHotels = payload.data.hotels.length > 0
  const pageSize = payload.pageSize ?? payload.data.pagination.pageSize ?? 20

  return {
    messageId: payload.messageId,
    metadata: payload.metadata,
    initialData: payload.data,
    pageSize,
    filters: initialFilters,
    allHotels: payload.data.hotels,
    pagination: payload.data.pagination,
    searchId: payload.data.searchId,
    loading: false,
    loadingMore: false,
    initialLoadComplete: hasInitialHotels,
    availableFilters: null,
    availableFiltersSearchId: undefined,
    loadingFilters: false,
    applyingFilters: false,
    lastAppliedFiltersKey: serializeFilters(initialFilters),
  }
}

interface HotelsDialogStore {
  route: HotelsDialogRoute
  sessionsByType: DialogSessionsByType
  registerMessagePayload: (payload: OpenHotelsDialogPayload) => void
  openFromMessage: (payload: OpenHotelsDialogPayload) => void
  goBack: () => void
  close: () => void
  goToDetail: (hotelId: string) => void
  goToPayment: (rateHash?: string) => void
  hydrateFromUrl: () => void
  updateFilters: <K extends keyof HotelFilters>(key: K, value: HotelFilters[K]) => void
  clearFilters: () => void
  setSessionLoading: (messageId: string, loading: boolean) => void
  setSessionInitialSearchResult: (messageId: string, result: SearchResultDto) => void
  setSessionFilteredSearchResult: (
    messageId: string,
    result: SearchResultDto,
    filtersKey: string
  ) => void
  setSessionAvailableFilters: (
    messageId: string,
    filters: AvailableFilters,
    searchId: string
  ) => void
  setSessionLoadingFilters: (messageId: string, loadingFilters: boolean) => void
  setSessionApplyingFilters: (messageId: string, applyingFilters: boolean) => void
  resetSessionSearchContext: (messageId: string) => void
  loadMore: () => Promise<void>
}

export const useHotelsDialogStore = create<HotelsDialogStore>((set, get) => {
  const applyRoute = (nextRoute: HotelsDialogRoute, mode: 'push' | 'replace' | 'none') => {
    const { route } = get()

    if (isSameRoute(route, nextRoute)) {
      return
    }

    if (typeof window !== 'undefined') {
      if (mode === 'push') {
        pushHotelsDialogState(nextRoute)
      } else if (mode === 'replace') {
        replaceHotelsDialogState(nextRoute)
      }
    }

    set({ route: nextRoute })
  }

  const withHotelsSession = (
    messageId: string,
    updater: (session: HotelsDialogSessionState) => HotelsDialogSessionState
  ) => {
    set(state => {
      const current = state.sessionsByType.hotels[messageId]
      if (!current) {
        return state
      }

      return {
        sessionsByType: {
          ...state.sessionsByType,
          hotels: {
            ...state.sessionsByType.hotels,
            [messageId]: updater(current),
          },
        },
      }
    })
  }

  return {
    route: CLOSED_HOTELS_DIALOG_ROUTE,
    sessionsByType: {
      hotels: {},
    },

    registerMessagePayload: payload => {
      set(state => {
        const existing = state.sessionsByType.hotels[payload.messageId]

        if (existing) {
          const incomingHasHotels = payload.data.hotels.length > 0
          const shouldSeedFromIncoming =
            !existing.initialLoadComplete &&
            existing.allHotels.length === 0 &&
            incomingHasHotels

          const updatedSession: HotelsDialogSessionState = {
            ...existing,
            metadata: payload.metadata,
            initialData: payload.data,
            pageSize: payload.pageSize ?? payload.data.pagination.pageSize ?? existing.pageSize,
            ...(shouldSeedFromIncoming
              ? {
                  allHotels: payload.data.hotels,
                  pagination: payload.data.pagination,
                  searchId: payload.data.searchId || existing.searchId,
                  initialLoadComplete: true,
                }
              : {
                  searchId: existing.searchId || payload.data.searchId || '',
                }),
          }

          return {
            sessionsByType: {
              ...state.sessionsByType,
              hotels: {
                ...state.sessionsByType.hotels,
                [payload.messageId]: updatedSession,
              },
            },
          }
        }

        return {
          sessionsByType: {
            ...state.sessionsByType,
            hotels: {
              ...state.sessionsByType.hotels,
              [payload.messageId]: createSession(payload),
            },
          },
        }
      })
    },

    openFromMessage: payload => {
      get().registerMessagePayload(payload)
      applyRoute(openRouteFromMessage(payload.messageId), 'push')
    },

    goBack: () => {
      if (typeof window !== 'undefined' && window.history.length > 1) {
        window.history.back()
        return
      }

      applyRoute(getFallbackBackRoute(get().route), 'replace')
    },

    close: () => {
      applyRoute(getClosedRoute(get().route), 'push')
    },

    goToDetail: hotelId => {
      const nextRoute = getDetailRoute(get().route, hotelId)
      if (!nextRoute) {
        return
      }

      applyRoute(nextRoute, 'push')
    },

    goToPayment: rateHash => {
      const nextRoute = getPaymentRoute(get().route, rateHash)
      if (!nextRoute) {
        return
      }

      applyRoute(nextRoute, 'push')
    },

    hydrateFromUrl: () => {
      if (typeof window === 'undefined') {
        return
      }

      const { route: currentRoute } = get()
      const { route: parsedRoute, wasNormalized } = readHotelsDialogRouteState(window.location.search)

      const currentMessageId = getRouteMessageId(currentRoute)
      const nextRoute =
        parsedRoute.kind === 'closed' && currentMessageId
          ? {
              kind: 'closed' as const,
              dialogType: currentRoute.dialogType,
              messageId: currentMessageId,
            }
          : parsedRoute

      if (wasNormalized) {
        replaceHotelsDialogState(nextRoute)
      }

      applyRoute(nextRoute, 'none')
    },

    updateFilters: (key, value) => {
      const messageId = getRouteMessageId(get().route)

      if (!messageId) {
        return
      }

      withHotelsSession(messageId, session => {
        const nextFilters = { ...session.filters }

        if (value === undefined || value === null || value === '') {
          delete nextFilters[key]
        } else {
          nextFilters[key] = value
        }

        return {
          ...session,
          filters: nextFilters,
        }
      })
    },

    clearFilters: () => {
      const messageId = getRouteMessageId(get().route)

      if (!messageId) {
        return
      }

      withHotelsSession(messageId, session => ({
        ...session,
        filters: {},
      }))
    },

    setSessionLoading: (messageId, loading) => {
      withHotelsSession(messageId, session => ({
        ...session,
        loading,
      }))
    },

    setSessionInitialSearchResult: (messageId, result) => {
      withHotelsSession(messageId, session => ({
        ...session,
        initialData: result,
        allHotels: result.hotels,
        pagination: result.pagination,
        searchId: result.searchId,
        initialLoadComplete: true,
        lastAppliedFiltersKey: serializeFilters(session.filters),
      }))
    },

    setSessionFilteredSearchResult: (messageId, result, filtersKey) => {
      withHotelsSession(messageId, session => ({
        ...session,
        initialData: result,
        allHotels: result.hotels,
        pagination: result.pagination,
        searchId: result.searchId,
        lastAppliedFiltersKey: filtersKey,
      }))
    },

    setSessionAvailableFilters: (messageId, filters, searchId) => {
      withHotelsSession(messageId, session => ({
        ...session,
        availableFilters: filters,
        availableFiltersSearchId: searchId,
      }))
    },

    setSessionLoadingFilters: (messageId, loadingFilters) => {
      withHotelsSession(messageId, session => ({
        ...session,
        loadingFilters,
      }))
    },

    setSessionApplyingFilters: (messageId, applyingFilters) => {
      withHotelsSession(messageId, session => ({
        ...session,
        applyingFilters,
      }))
    },

    resetSessionSearchContext: messageId => {
      withHotelsSession(messageId, session => ({
        ...session,
        allHotels: [],
        pagination: undefined,
        searchId: '',
        loading: false,
        loadingMore: false,
        loadingFilters: false,
        applyingFilters: false,
        initialLoadComplete: false,
        availableFilters: null,
        availableFiltersSearchId: undefined,
        lastAppliedFiltersKey: EMPTY_FILTERS_KEY,
      }))
    },

    loadMore: async () => {
      const { route, sessionsByType } = get()

      if (!isRouteOpen(route)) {
        return
      }

      const messageId = route.messageId
      const session = sessionsByType.hotels[messageId]

      if (!session?.searchId || !session.pagination || session.loadingMore) {
        return
      }

      if (session.pagination.page >= session.pagination.totalPages) {
        return
      }

      withHotelsSession(messageId, current => ({
        ...current,
        loadingMore: true,
      }))

      try {
        const nextPage = session.pagination.page + 1
        const result = await getSearchPage(session.searchId, nextPage, session.pageSize, session.filters)

        withHotelsSession(messageId, current => ({
          ...current,
          allHotels: [...current.allHotels, ...result.hotels],
          pagination: result.pagination,
          loadingMore: false,
        }))
      } catch (error) {
        console.error('Failed to load more hotels:', error)

        withHotelsSession(messageId, current => ({
          ...current,
          loadingMore: false,
        }))
      }
    },
  }
})

export { EMPTY_FILTERS_KEY }
export type { HotelsDialogRoute, HotelsDialogSessionState } from '@/lib/dialog/hotelsDialogTypes'
