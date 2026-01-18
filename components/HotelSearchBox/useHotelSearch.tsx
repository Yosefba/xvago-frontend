'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { http } from '../../lib/api/client'
import { SearchOption, SuggestResponse } from './types'

const RECENT_SEARCHES_KEY = 'hotel_recent_searches'
const MAX_RECENT_SEARCHES = 5

interface RecentSearch {
  id: string
  name: string
  type: 'hotel' | 'destination'
  timestamp: number
  // Destination-specific fields
  country_code?: string
  country_name?: string
  // Hotel-specific fields
  hid?: string
  region_id?: string
  regionName?: string
}

export const useHotelSearch = () => {
  const [inputValue, setInputValue] = useState('')
  const [options, setOptions] = useState<SearchOption[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recentSearches, setRecentSearches] = useState<SearchOption[]>([])

  const debounceTimerRef = useRef<number | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  // Load recent searches from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_SEARCHES_KEY)
      if (stored) {
        const parsed: RecentSearch[] = JSON.parse(stored)
        const searches: SearchOption[] = parsed.map(item => ({
          id: item.id,
          name: item.name,
          type: item.type,
          ...(item.type === 'hotel'
            ? {
                hid: item.hid || item.id,
                region_id: item.region_id || '',
                regionName: item.regionName || '',
              }
            : {
                country_code: item.country_code || '',
                country_name: item.country_name || '',
              }),
        })) as SearchOption[]
        setRecentSearches(searches)
      }
    } catch (err) {
      console.error('Error loading recent searches:', err)
    }
  }, [])

  // Save to recent searches
  const saveToRecentSearches = useCallback((option: SearchOption) => {
    // Don't save popular destinations to recent searches
    if (option.type === 'popular_destination') {
      return
    }

    try {
      const stored = localStorage.getItem(RECENT_SEARCHES_KEY)
      let searches: RecentSearch[] = stored ? JSON.parse(stored) : []

      // Remove if already exists
      searches = searches.filter(s => s.id !== option.id)

      // Add to beginning
      const recentSearch: RecentSearch = {
        id: option.type === 'hotel' ? option.hid : option.id,
        name: option.name,
        type: option.type,
        timestamp: Date.now(),
      }

      // Add type-specific fields
      if (option.type === 'hotel') {
        recentSearch.hid = option.hid
        recentSearch.region_id = option.region_id
        recentSearch.regionName = option.regionName
      } else {
        recentSearch.country_code = option.country_code
        recentSearch.country_name = option.country_name
      }

      searches.unshift(recentSearch)

      // Keep only MAX_RECENT_SEARCHES
      searches = searches.slice(0, MAX_RECENT_SEARCHES)

      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(searches))

      // Update state
      const updatedSearches: SearchOption[] = searches.map(item => ({
        id: item.id,
        name: item.name,
        type: item.type,
        ...(item.type === 'hotel'
          ? {
              hid: item.hid || item.id,
              region_id: item.region_id || '',
              regionName: item.regionName || '',
            }
          : {
              country_code: item.country_code || '',
              country_name: item.country_name || '',
            }),
      })) as SearchOption[]

      setRecentSearches(updatedSearches)
    } catch (err) {
      console.error('Error saving recent search:', err)
    }
  }, [])

  // Clear recent searches
  const clearRecentSearches = useCallback(() => {
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY)
      setRecentSearches([])
    } catch (err) {
      console.error('Error clearing recent searches:', err)
    }
  }, [])

  useEffect(() => {
    // Clear previous timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    // Reset error
    setError(null)

    // Don't search if input is too short
    if (inputValue.length < 2) {
      setOptions([])
      setLoading(false)
      return
    }

    // Debounce the search
    debounceTimerRef.current = window.setTimeout(async () => {
      setLoading(true)

      // Create new abort controller
      abortControllerRef.current = new AbortController()

      try {
        const response = await http.post<SuggestResponse>(
          '/hotels/suggest',
          {
            query: inputValue,
            language: 'en',
          },
          {
            signal: abortControllerRef.current.signal,
          }
        )

        if (response.data.success) {
          const { destinations, hotels } = response.data.data

          const mappedOptions: SearchOption[] = [
            ...destinations.map(dest => ({ ...dest, type: 'destination' as const })),
            ...hotels.map(hotel => ({ ...hotel, type: 'hotel' as const })),
          ]

          setOptions(mappedOptions)
          setError(null)
        } else {
          setOptions([])
          setError('Failed to fetch suggestions')
        }
      } catch (err: unknown) {
        if (err instanceof Error && (err.name === 'AbortError' || err.name === 'CanceledError')) {
          // Request was cancelled, don't show error
          return
        }
        console.error('Error fetching suggestions:', err)
        setOptions([])
        const errorMessage =
          err &&
          typeof err === 'object' &&
          'response' in err &&
          err.response &&
          typeof err.response === 'object' &&
          'data' in err.response &&
          err.response.data &&
          typeof err.response.data === 'object' &&
          'message' in err.response.data &&
          typeof err.response.data.message === 'string'
            ? err.response.data.message
            : 'Failed to fetch suggestions. Please try again.'
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }, 300)

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [inputValue])

  const resetSearch = useCallback(() => {
    setInputValue('')
    setOptions([])
    setError(null)
    setLoading(false)
  }, [])

  return {
    inputValue,
    setInputValue,
    options,
    loading,
    error,
    recentSearches,
    resetSearch,
    saveToRecentSearches,
    clearRecentSearches,
  }
}
