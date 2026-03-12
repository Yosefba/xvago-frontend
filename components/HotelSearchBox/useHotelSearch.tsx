'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { http } from '../../lib/api/client'
import { SearchOption, SuggestResponse } from './types'

const RECENT_SEARCHES_KEY = 'hotel_recent_searches'
const MAX_RECENT_SEARCHES = 5

// Supported languages for the suggest API
const SUPPORTED_LANGUAGES = [
  'ar',
  'bg',
  'cs',
  'da',
  'de',
  'el',
  'en',
  'es',
  'fi',
  'fr',
  'he',
  'hu',
  'it',
  'ja',
  'kk',
  'ko',
  'nl',
  'no',
  'pl',
  'pt',
  'pt_PT',
  'ro',
  'ru',
  'sq',
  'sr',
  'sv',
  'th',
  'tr',
  'uk',
  'vi',
  'zh_CN',
  'zh_TW',
] as const

/**
 * Detects the language of the query text based on script detection.
 * For non-Latin scripts (Arabic, Cyrillic, Hebrew, etc.), detection is definitive.
 * For Latin scripts, falls back to browser language preference.
 */
const detectLanguage = (query: string): string => {
  const text = query.trim()

  // Non-Latin scripts (definitive detection)
  if (/[\u0600-\u06FF\u0750-\u077F]/.test(text)) return 'ar' // Arabic
  if (/[\u0400-\u04FF]/.test(text)) {
    // Cyrillic - could be Russian, Ukrainian, Bulgarian, Serbian, Kazakh
    if (/[іїєґ]/i.test(text)) return 'uk' // Ukrainian-specific characters
    if (/[ңқәіөұүһ]/i.test(text)) return 'kk' // Kazakh-specific characters
    return 'ru' // Default to Russian for Cyrillic
  }
  if (/[\u0590-\u05FF]/.test(text)) return 'he' // Hebrew
  if (/[\u0370-\u03FF]/.test(text)) return 'el' // Greek
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(text)) return 'ja' // Japanese (Hiragana/Katakana)
  if (/[\uAC00-\uD7AF]/.test(text)) return 'ko' // Korean (Hangul)
  if (/[\u4E00-\u9FFF]/.test(text)) return 'zh_CN' // Chinese (simplified default)
  if (/[\u0E00-\u0E7F]/.test(text)) return 'th' // Thai

  // Latin scripts → use browser language
  const browserLang = (typeof navigator !== 'undefined' ? navigator.language : 'en').toLowerCase()
  const langCode = browserLang.split('-')[0]

  // Map common variants
  if (browserLang === 'pt-pt') return 'pt_PT'
  if (browserLang.startsWith('zh-')) {
    return browserLang.includes('tw') || browserLang.includes('hk') ? 'zh_TW' : 'zh_CN'
  }

  return SUPPORTED_LANGUAGES.includes(langCode as (typeof SUPPORTED_LANGUAGES)[number])
    ? langCode
    : 'en'
}

interface RecentSearch {
  id: string
  name: string
  type: 'hotel' | 'destination'
  timestamp: number
  // Destination-specific fields
  country_code?: string
  country_name?: string
  regionNameLocalized?: string
  countryNameLocalized?: string
  canonicalCountrySegment?: string
  canonicalRegionSegment?: string
  // Hotel-specific fields
  hid?: string
  region_id?: string
  regionName?: string
}

const cleanString = (value?: string): string | undefined => {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

const mapRecentToSearchOption = (item: RecentSearch): SearchOption => {
  if (item.type === 'hotel') {
    return {
      id: item.id,
      name: item.name,
      type: 'hotel',
      hid: item.hid || item.id,
      region_id: item.region_id || '',
      regionName: item.regionName || '',
    }
  }

  const regionNameLocalized = cleanString(item.regionNameLocalized) || cleanString(item.name)
  const countryNameLocalized = cleanString(item.countryNameLocalized) || cleanString(item.country_name)

  return {
    id: item.id,
    name: regionNameLocalized || item.name,
    type: 'destination',
    country_code: item.country_code || '',
    country_name: countryNameLocalized || item.country_name || '',
    regionNameLocalized,
    countryNameLocalized,
    canonicalCountrySegment: cleanString(item.canonicalCountrySegment),
    canonicalRegionSegment: cleanString(item.canonicalRegionSegment),
  }
}

const mapSuggestDestinationToSearchOption = (
  destination: SuggestResponse['data']['destinations'][number]
): SearchOption => {
  const regionNameLocalized = cleanString(destination.regionNameLocalized) || cleanString(destination.name)
  const countryNameLocalized =
    cleanString(destination.countryNameLocalized) || cleanString(destination.country_name)

  return {
    ...destination,
    type: 'destination',
    name: regionNameLocalized || destination.name,
    country_name: countryNameLocalized || destination.country_name,
    regionNameLocalized,
    countryNameLocalized,
    canonicalCountrySegment: cleanString(destination.canonicalCountrySegment),
    canonicalRegionSegment: cleanString(destination.canonicalRegionSegment),
  }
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
        const searches: SearchOption[] = parsed.map(mapRecentToSearchOption)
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
        name:
          option.type === 'destination'
            ? option.regionNameLocalized || option.name
            : option.name,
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
        recentSearch.regionNameLocalized = option.regionNameLocalized
        recentSearch.countryNameLocalized = option.countryNameLocalized
        recentSearch.canonicalCountrySegment = option.canonicalCountrySegment
        recentSearch.canonicalRegionSegment = option.canonicalRegionSegment
      }

      searches.unshift(recentSearch)

      // Keep only MAX_RECENT_SEARCHES
      searches = searches.slice(0, MAX_RECENT_SEARCHES)

      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(searches))

      // Update state
      const updatedSearches: SearchOption[] = searches.map(mapRecentToSearchOption)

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

  // Execute the actual search (wrapped in a function to be called explicitly)
  const performSearch = useCallback((query: string) => {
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

    // Don't search if input is too short (check trimmed value)
    const trimmedInput = query.trim()
    if (trimmedInput.length < 2) {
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
            query: trimmedInput,
            language: detectLanguage(trimmedInput),
          },
          {
            signal: abortControllerRef.current.signal,
          }
        )

        if (response.data.success) {
          const { destinations, hotels } = response.data.data

          const mappedOptions: SearchOption[] = [
            ...destinations.map(mapSuggestDestinationToSearchOption),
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
  }, [])

  // Explicit handler for input changes that should trigger search
  const handleInputChange = useCallback(
    (value: string) => {
      setInputValue(value)
      performSearch(value)
    },
    [performSearch]
  )

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  const resetSearch = useCallback(() => {
    setInputValue('')
    setOptions([])
    setError(null)
    setLoading(false)
  }, [])

  return {
    inputValue,
    setInputValue, // Use this for programmatic updates (won't trigger search)
    handleInputChange, // Use this for user typing (triggers search)
    triggerSearch: performSearch, // Use this to manually trigger search (e.g. on focus)
    options,
    loading,
    error,
    recentSearches,
    resetSearch,
    saveToRecentSearches,
    clearRecentSearches,
  }
}
