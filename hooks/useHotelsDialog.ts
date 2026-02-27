// hooks/useHotelsDialog.ts
'use client'

import { useEffect, useMemo, useState, useCallback, useRef } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { hotelsSearch, getSearchPage, getAvailableFilters } from '@/lib/api/hotels'
import type { SearchResultDto, HotelDto, AvailableFilters, HotelFilters } from '@/lib/api/hotels'
import { useFilters } from './useFilters'
import { SearchResultChatDto } from '@/types/searchResultDto'
import { getFilterKeys } from '@/lib/search/params'
import { useAdoptCurrencyResolution } from '@/lib/hooks/use-adopt-currency-resolution'
import { useCurrencyStore } from '@/lib/stores/currency-store'

interface UseHotelsDialogParams {
  chatId: string | undefined
  id: string
  metadata: SearchResultChatDto['metadata']
  initialData: SearchResultDto
}

type ViewState = 'list' | 'detail' | 'payment'

/**
 * useHotelsDialog manages the state and navigation logic for the hotels dialog.
 * It handles:
 * - Opening/closing the dialog using URL search params
 * - Fetching hotel data when the dialog opens
 * - Infinite scroll pagination with getSearchPage
 * - Navigation between hotel list, detail, and payment views
 *
 * URL Structure:
 * - List view: ?dialog=hotels&messageId=123
 * - Detail view: ?dialog=hotels&messageId=123&hotelId=456
 * - Payment view: ?dialog=hotels&messageId=123&hotelId=456&view=payment&rateHash=xxx
 */
export function useHotelsDialog({
  chatId,
  id,
  metadata,
  initialData,
}: UseHotelsDialogParams) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const currencyRevision = useCurrencyStore(state => state.currencyRevision)

  // Read state from URL search params
  const dialogType = searchParams.get('dialog')
  const urlMessageId = searchParams.get('messageId')
  const hotelId = searchParams.get('hotelId')
  const viewParam = searchParams.get('view')

  // Determine if dialog is open based on URL search params
  const open = useMemo(() => {
    return dialogType === 'hotels' && urlMessageId === id
  }, [dialogType, urlMessageId, id])

  // Determine current view state based on URL search params
  const viewState = useMemo((): ViewState => {
    if (!open) return 'list'
    if (viewParam === 'payment' && hotelId) return 'payment'
    if (hotelId) return 'detail'
    return 'list'
  }, [open, viewParam, hotelId])

  // Determine if we're on the payment page (kept for backward compatibility)
  const isPaymentPage = viewState === 'payment'

  const [allHotels, setAllHotels] = useState<HotelDto[]>(initialData?.hotels || [])
  const [pagination, setPagination] = useState<SearchResultDto['pagination'] | undefined>(
    initialData?.pagination
  )
  const [searchId, setSearchId] = useState<string>(initialData?.searchId || '')
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [initialLoadComplete, setInitialLoadComplete] = useState(!!initialData?.hotels?.length)
  const [effectiveCurrency, setEffectiveCurrency] = useState(initialData?.effectiveCurrency)
  const [effectiveCurrencySource, setEffectiveCurrencySource] = useState(initialData?.currencySource)

  useAdoptCurrencyResolution({
    effectiveCurrency,
    currencySource: effectiveCurrencySource,
  })

  // Initialize filters from metadata.appliedFilters
  const initialFilters = useMemo(() => {
    const applied = metadata.appliedFilters || {}
    const filters: HotelFilters = {}

    if (applied.starRatings && applied.starRatings.length > 0) {
      filters.starRatings = applied.starRatings.join(',')
    }

    if (applied.priceRange) {
      if (applied.priceRange.min !== undefined) filters.minPrice = String(applied.priceRange.min)
      if (applied.priceRange.max !== undefined) filters.maxPrice = String(applied.priceRange.max)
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
  }, [metadata.appliedFilters])

  // Filter management with URL synchronization
  // Note: readFromUrlOnInit is false to prevent loading stale filters from previous dialog sessions
  const { filters, updateFilter, removeFilter, clearFilters, hasFilters, activeFilterCount } =
    useFilters({
      syncWithUrl: true,
      readFromUrlOnInit: false,
    })

  const [availableFilters, setAvailableFilters] = useState<AvailableFilters | null>(null)
  const [loadingFilters, setLoadingFilters] = useState(false)
  const [applyingFilters, setApplyingFilters] = useState(false)

  // Debounce timer ref for filter changes
  const filterDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const filterRequestAbortRef = useRef<AbortController | null>(null)
  // Track the previous filters to detect actual changes (not just initialization)
  const prevFiltersRef = useRef<HotelFilters>({})

  const syncCurrencyResolution = useCallback(
    (result?: Pick<SearchResultDto, 'effectiveCurrency' | 'currencySource'>) => {
      if (!result?.effectiveCurrency) {
        return
      }

      setEffectiveCurrency(result.effectiveCurrency)
      setEffectiveCurrencySource(result.currencySource)
    },
    []
  )

  // Sync with initialData when it changes (e.g., different message selected)
  useEffect(() => {
    syncCurrencyResolution(initialData)

    if (initialData && initialData.hotels?.length > 0) {
      setAllHotels(initialData.hotels)
      setPagination(initialData.pagination)
      setSearchId(initialData.searchId)
      setInitialLoadComplete(true)
      // Reset filter tracking when loading new data
      prevFiltersRef.current = {}
    }
  }, [initialData, syncCurrencyResolution])

  // Reset filter tracking when dialog opens/closes
  useEffect(() => {
    if (!open) {
      prevFiltersRef.current = {}
      // Reset initial load flag when dialog closes
      setInitialLoadComplete(false)
    } else {
      // Reset tracking when dialog opens
      prevFiltersRef.current = {}
    }
  }, [open])

  // Currency change invalidates current search context (searchId/hash/prebook flow).
  useEffect(() => {
    if (!open) return
    setAllHotels([])
    setPagination(undefined)
    setSearchId('')
    setInitialLoadComplete(false)
    prevFiltersRef.current = {}
  }, [currencyRevision, open])

  // Fetch hotels only once when we first open the dialog and don't have data
  useEffect(() => {
    // Only fetch if:
    // 1. Dialog is open
    // 2. We haven't completed the initial load yet
    // This prevents re-fetching when filters return empty results
    if (!open || initialLoadComplete) return

    const controller = new AbortController()
    setLoading(true)

    // Only send backend-supported fields
    const searchRequest = {
      destination: metadata.destination,
      check_in: metadata.check_in,
      check_out: metadata.check_out,
      hotel_name: metadata.hotel_name,
      guests: metadata.guests,
    }

    hotelsSearch(searchRequest, undefined, filters, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) {
          setAllHotels(result.hotels)
          setPagination(result.pagination)
          setSearchId(result.searchId)
          setInitialLoadComplete(true)
          syncCurrencyResolution(result)
          // Update prevFiltersRef to avoid redundant fetch in filter effect
          prevFiltersRef.current = filters
        }
      })
      .catch(error => {
        if (controller.signal.aborted) return
        console.error('Failed to fetch hotels:', error)
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => {
      controller.abort()
    }
  }, [open, initialLoadComplete, metadata, filters, syncCurrencyResolution])

  // Fetch available filters when searchId is available
  useEffect(() => {
    if (!searchId || !open) return

    const controller = new AbortController()
    setLoadingFilters(true)

    getAvailableFilters(searchId, controller.signal)
      .then(filters => {
        if (!controller.signal.aborted) {
          setAvailableFilters(filters)
        }
      })
      .catch(error => {
        if (controller.signal.aborted) return
        console.error('Failed to fetch available filters:', error)
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingFilters(false)
        }
      })

    return () => {
      controller.abort()
    }
  }, [searchId, open])

  // Apply filters with debouncing
  useEffect(() => {
    if (!searchId || !open) {
      setApplyingFilters(false)
      return
    }

    // Check if filters actually changed
    const filtersChanged = JSON.stringify(filters) !== JSON.stringify(prevFiltersRef.current)

    if (!filtersChanged) {
      return
    }

    const hasActiveFilters = Object.keys(filters).length > 0

    // Skip if this is just initialization (going from empty to empty)
    const wasEmpty = Object.keys(prevFiltersRef.current).length === 0
    if (!hasActiveFilters && wasEmpty) {
      prevFiltersRef.current = filters
      return
    }

    // Clear any existing timeout
    if (filterDebounceRef.current) {
      clearTimeout(filterDebounceRef.current)
    }
    if (filterRequestAbortRef.current) {
      filterRequestAbortRef.current.abort()
      filterRequestAbortRef.current = null
    }

    // Debounce filter changes (300ms for most filters, immediate for checkboxes)
    const shouldDebounce = filters.minPrice || filters.maxPrice
    const debounceTime = shouldDebounce ? 300 : 0

    filterDebounceRef.current = setTimeout(async () => {
      const controller = new AbortController()
      filterRequestAbortRef.current = controller
      setApplyingFilters(true)

      try {
        const result = await getSearchPage(searchId, 1, 20, filters, undefined, controller.signal)
        if (controller.signal.aborted) return
        setAllHotels(result.hotels)
        setPagination(result.pagination)
        syncCurrencyResolution(result)

        // Update previous filters
        prevFiltersRef.current = filters
      } catch (error) {
        if (controller.signal.aborted) return
        console.error('Failed to apply filters:', error)
      } finally {
        if (!controller.signal.aborted) {
          setApplyingFilters(false)
        }
        if (filterRequestAbortRef.current === controller) {
          filterRequestAbortRef.current = null
        }
      }
    }, debounceTime)

    return () => {
      if (filterDebounceRef.current) {
        clearTimeout(filterDebounceRef.current)
      }
      if (filterRequestAbortRef.current) {
        filterRequestAbortRef.current.abort()
        filterRequestAbortRef.current = null
      }
      setApplyingFilters(false)
    }
  }, [filters, searchId, open, syncCurrencyResolution])

  // Load more hotels for infinite scroll
  const loadMoreHotels = useCallback(async () => {
    if (!searchId || !pagination || loadingMore) return
    if (pagination.page >= pagination.totalPages) return

    setLoadingMore(true)

    try {
      const nextPage = pagination.page + 1
      const result = await getSearchPage(searchId, nextPage, 20, filters)

      setAllHotels(prev => [...prev, ...result.hotels])
      setPagination(result.pagination)
      syncCurrencyResolution(result)
    } catch (error) {
      console.error('Failed to load more hotels:', error)
    } finally {
      setLoadingMore(false)
    }
  }, [searchId, pagination, loadingMore, filters, syncCurrencyResolution])

  // Helper to create URL with search params
  const createUrlWithParams = useCallback(
    (params: Record<string, string | undefined>) => {
      const newParams = new URLSearchParams(searchParams.toString())

      // Update params
      Object.entries(params).forEach(([key, value]) => {
        if (value === undefined) {
          newParams.delete(key)
        } else {
          newParams.set(key, value)
        }
      })

      return `${pathname}?${newParams.toString()}`
    },
    [pathname, searchParams]
  )

  // Navigation functions using search params
  const openDialog = useCallback(() => {
    if (!chatId) return

    // Include initial filters in the opening URL
    // This ensures filters are applied immediately without delay/flicker
    const params: Record<string, string | undefined> = {
      dialog: 'hotels',
      messageId: id,
      hotelId: undefined,
      view: undefined,
      rateHash: undefined,
      ...initialFilters, // Spread initial filters into URL params
    }

    const url = createUrlWithParams(params)
    router.push(url)
  }, [chatId, id, router, createUrlWithParams, initialFilters])

  const closeDialog = useCallback(() => {
    if (!chatId) return

    // Clear all filters when closing
    const filterKeys = getFilterKeys()
    const filtersToClear = filterKeys.reduce(
      (acc, key) => ({ ...acc, [key]: undefined }),
      {} as Record<string, undefined>
    )

    const url = createUrlWithParams({
      dialog: undefined,
      messageId: undefined,
      hotelId: undefined,
      view: undefined,
      rateHash: undefined,
      ...filtersToClear, // Clear filters from URL
    })
    router.push(url)
  }, [chatId, router, createUrlWithParams])

  const goBackFromDetail = useCallback(() => {
    if (!chatId) return
    const url = createUrlWithParams({
      dialog: 'hotels',
      messageId: id,
      hotelId: undefined,
      view: undefined,
      rateHash: undefined,
    })
    router.push(url)
  }, [chatId, id, router, createUrlWithParams])

  const goBackFromPayment = useCallback(() => {
    if (!chatId || !hotelId) return
    const url = createUrlWithParams({
      dialog: 'hotels',
      messageId: id,
      hotelId: hotelId,
      view: undefined,
      rateHash: undefined,
    })
    router.push(url)
  }, [chatId, id, hotelId, router, createUrlWithParams])

  const navigateToHotelDetail = useCallback(
    (selectedHotelId: string) => {
      if (!chatId) return
      const url = createUrlWithParams({
        dialog: 'hotels',
        messageId: id,
        hotelId: selectedHotelId,
        view: undefined,
        rateHash: undefined,
      })
      router.push(url)
    },
    [chatId, id, router, createUrlWithParams]
  )

  const navigateToPayment = useCallback(
    (rateHash?: string) => {
      if (!chatId || !hotelId) return
      const url = createUrlWithParams({
        dialog: 'hotels',
        messageId: id,
        hotelId: hotelId,
        view: 'payment',
        rateHash: rateHash,
      })
      router.push(url)
    },
    [chatId, id, hotelId, router, createUrlWithParams]
  )

  const hasMore = pagination ? pagination.page < pagination.totalPages : false

  return {
    open,
    loading,
    allHotels,
    pagination,
    searchId,
    openDialog,
    closeDialog,
    goBackFromDetail,
    goBackFromPayment,
    navigateToHotelDetail,
    navigateToPayment,
    loadMoreHotels,
    loadingMore,
    hasMore,
    isPaymentPage,
    viewState,
    hotelId,
    // Filter-related
    filters,
    updateFilter,
    removeFilter,
    clearFilters,
    hasFilters,
    activeFilterCount,
    availableFilters,
    loadingFilters,
    applyingFilters,
  }
}
