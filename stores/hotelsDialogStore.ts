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
import type {
  HotelsDialogRouteState,
  HotelsDialogSessionState,
  OpenHotelsDialogPayload,
} from '@/lib/dialog/hotelsDialogTypes'

const EMPTY_FILTERS_KEY = '{}'

const CLOSED_ROUTE_STATE: HotelsDialogRouteState = {
  open: false,
  view: 'list',
}

const serializeFilters = (filters: HotelFilters) => JSON.stringify(filters)

const buildInitialFilters = (
  metadata: SearchResultChatDto['metadata']
): HotelFilters => {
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

  return {
    messageId: payload.messageId,
    metadata: payload.metadata,
    initialData: payload.data,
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
    effectiveCurrency: payload.data.effectiveCurrency,
    effectiveCurrencySource: payload.data.currencySource,
    lastAppliedFiltersKey: serializeFilters(initialFilters),
  }
}

interface HotelsDialogStore {
  activeRouteState: HotelsDialogRouteState
  sessionsByMessageId: Record<string, HotelsDialogSessionState>
  registerMessagePayload: (payload: OpenHotelsDialogPayload) => void
  openFromMessage: (payload: OpenHotelsDialogPayload) => void
  close: () => void
  toDetail: (hotelId: string) => void
  toPayment: (rateHash?: string) => void
  backToList: () => void
  backToDetail: () => void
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
  const syncRouteState = (nextState: HotelsDialogRouteState, mode: 'push' | 'replace' | 'none') => {
    if (typeof window !== 'undefined') {
      if (mode === 'push') {
        pushHotelsDialogState(nextState)
      } else if (mode === 'replace') {
        replaceHotelsDialogState(nextState)
      }
    }

    set({ activeRouteState: nextState })
  }

  const withSession = (
    messageId: string,
    updater: (session: HotelsDialogSessionState) => HotelsDialogSessionState
  ) => {
    set(state => {
      const current = state.sessionsByMessageId[messageId]
      if (!current) {
        return state
      }

      return {
        sessionsByMessageId: {
          ...state.sessionsByMessageId,
          [messageId]: updater(current),
        },
      }
    })
  }

  return {
    activeRouteState: CLOSED_ROUTE_STATE,
    sessionsByMessageId: {},

    registerMessagePayload: payload => {
      set(state => {
        const existing = state.sessionsByMessageId[payload.messageId]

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
            ...(shouldSeedFromIncoming
              ? {
                  allHotels: payload.data.hotels,
                  pagination: payload.data.pagination,
                  searchId: payload.data.searchId || existing.searchId,
                  initialLoadComplete: true,
                  effectiveCurrency: payload.data.effectiveCurrency ?? existing.effectiveCurrency,
                  effectiveCurrencySource: payload.data.currencySource ?? existing.effectiveCurrencySource,
                }
              : {
                  searchId: existing.searchId || payload.data.searchId || '',
                  effectiveCurrency: payload.data.effectiveCurrency ?? existing.effectiveCurrency,
                  effectiveCurrencySource: payload.data.currencySource ?? existing.effectiveCurrencySource,
                }),
          }

          return {
            sessionsByMessageId: {
              ...state.sessionsByMessageId,
              [payload.messageId]: updatedSession,
            },
          }
        }

        return {
          sessionsByMessageId: {
            ...state.sessionsByMessageId,
            [payload.messageId]: createSession(payload),
          },
        }
      })
    },

    openFromMessage: payload => {
      get().registerMessagePayload(payload)

      syncRouteState(
        {
          open: true,
          view: 'list',
          messageId: payload.messageId,
        },
        'push'
      )
    },

    close: () => {
      const { activeRouteState } = get()
      syncRouteState(
        {
          ...CLOSED_ROUTE_STATE,
          messageId: activeRouteState.messageId,
        },
        'push'
      )
    },

    toDetail: hotelId => {
      const { activeRouteState } = get()

      if (!activeRouteState.open || !activeRouteState.messageId) {
        return
      }

      syncRouteState(
        {
          open: true,
          view: 'detail',
          messageId: activeRouteState.messageId,
          hotelId,
        },
        'push'
      )
    },

    toPayment: rateHash => {
      const { activeRouteState } = get()

      if (!activeRouteState.open || !activeRouteState.messageId || !activeRouteState.hotelId) {
        return
      }

      syncRouteState(
        {
          open: true,
          view: 'payment',
          messageId: activeRouteState.messageId,
          hotelId: activeRouteState.hotelId,
          rateHash,
        },
        'push'
      )
    },

    backToList: () => {
      const { activeRouteState } = get()
      if (!activeRouteState.open || !activeRouteState.messageId) {
        return
      }

      syncRouteState(
        {
          open: true,
          view: 'list',
          messageId: activeRouteState.messageId,
        },
        'push'
      )
    },

    backToDetail: () => {
      const { activeRouteState } = get()
      if (!activeRouteState.open || !activeRouteState.messageId || !activeRouteState.hotelId) {
        return
      }

      syncRouteState(
        {
          open: true,
          view: 'detail',
          messageId: activeRouteState.messageId,
          hotelId: activeRouteState.hotelId,
        },
        'push'
      )
    },

    hydrateFromUrl: () => {
      if (typeof window === 'undefined') {
        return
      }

      const { activeRouteState } = get()
      const parsedState = readHotelsDialogRouteState(window.location.search)
      const nextState =
        !parsedState.open && activeRouteState.messageId
          ? { ...parsedState, messageId: activeRouteState.messageId }
          : parsedState

      syncRouteState(nextState, 'none')
    },

    updateFilters: (key, value) => {
      const { activeRouteState } = get()

      if (!activeRouteState.messageId) {
        return
      }

      withSession(activeRouteState.messageId, session => {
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
      const { activeRouteState } = get()

      if (!activeRouteState.messageId) {
        return
      }

      withSession(activeRouteState.messageId, session => ({
        ...session,
        filters: {},
      }))
    },

    setSessionLoading: (messageId, loading) => {
      withSession(messageId, session => ({
        ...session,
        loading,
      }))
    },

    setSessionInitialSearchResult: (messageId, result) => {
      withSession(messageId, session => ({
        ...session,
        allHotels: result.hotels,
        pagination: result.pagination,
        searchId: result.searchId,
        initialLoadComplete: true,
        effectiveCurrency: result.effectiveCurrency,
        effectiveCurrencySource: result.currencySource,
        lastAppliedFiltersKey: serializeFilters(session.filters),
      }))
    },

    setSessionFilteredSearchResult: (messageId, result, filtersKey) => {
      withSession(messageId, session => ({
        ...session,
        allHotels: result.hotels,
        pagination: result.pagination,
        searchId: result.searchId,
        effectiveCurrency: result.effectiveCurrency,
        effectiveCurrencySource: result.currencySource,
        lastAppliedFiltersKey: filtersKey,
      }))
    },

    setSessionAvailableFilters: (messageId, filters, searchId) => {
      withSession(messageId, session => ({
        ...session,
        availableFilters: filters,
        availableFiltersSearchId: searchId,
      }))
    },

    setSessionLoadingFilters: (messageId, loadingFilters) => {
      withSession(messageId, session => ({
        ...session,
        loadingFilters,
      }))
    },

    setSessionApplyingFilters: (messageId, applyingFilters) => {
      withSession(messageId, session => ({
        ...session,
        applyingFilters,
      }))
    },

    resetSessionSearchContext: messageId => {
      withSession(messageId, session => ({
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
      const { activeRouteState, sessionsByMessageId } = get()

      if (!activeRouteState.open || !activeRouteState.messageId) {
        return
      }

      const messageId = activeRouteState.messageId
      const session = sessionsByMessageId[messageId]

      if (!session?.searchId || !session.pagination || session.loadingMore) {
        return
      }

      if (session.pagination.page >= session.pagination.totalPages) {
        return
      }

      withSession(messageId, current => ({
        ...current,
        loadingMore: true,
      }))

      try {
        const nextPage = session.pagination.page + 1
        const result = await getSearchPage(session.searchId, nextPage, 20, session.filters)

        withSession(messageId, current => ({
          ...current,
          allHotels: [...current.allHotels, ...result.hotels],
          pagination: result.pagination,
          effectiveCurrency: result.effectiveCurrency,
          effectiveCurrencySource: result.currencySource,
          loadingMore: false,
        }))
      } catch (error) {
        console.error('Failed to load more hotels:', error)

        withSession(messageId, current => ({
          ...current,
          loadingMore: false,
        }))
      }
    },
  }
})

export { EMPTY_FILTERS_KEY }
export type { HotelsDialogRouteState, HotelsDialogSessionState } from '@/lib/dialog/hotelsDialogTypes'
