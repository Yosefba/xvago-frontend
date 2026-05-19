'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { http } from '../../lib/api/client'
import { SearchOption } from './types'

const RECENT_SEARCHES_KEY = 'hotel_recent_searches'
const MAX_RECENT_SEARCHES = 5
const SEARCH_DEBOUNCE_MS = 500
const DETAILS_TERMINATION_REQUEST_THRESHOLD = 14

// Supported languages for Google Places autocomplete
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
  type: 'google_place'
  timestamp: number
  description?: string
  secondaryText?: string
  placeId?: string
  placeTypes?: string[]
}

type GooglePlaceOption = Extract<SearchOption, { type: 'google_place' }>

const mapRecentToSearchOption = (item: RecentSearch): GooglePlaceOption => {
  return {
    id: item.placeId || item.id,
    placeId: item.placeId || item.id,
    name: item.name,
    description: item.description || item.name,
    secondaryText: item.secondaryText,
    placeTypes: item.placeTypes,
    type: 'google_place',
  }
}

const createSessionToken = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, char => {
    const randomValue =
      typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function'
        ? crypto.getRandomValues(new Uint8Array(1))[0]
        : Math.floor(Math.random() * 256)

    return (Number(char) ^ (randomValue & (15 >> (Number(char) / 4)))).toString(16)
  })
}

export const useHotelSearch = () => {
  const [inputValue, setInputValue] = useState('')
  const [options, setOptions] = useState<SearchOption[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recentSearches, setRecentSearches] = useState<SearchOption[]>([])

  const debounceTimerRef = useRef<number | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const pendingQueryRef = useRef<string | null>(null)
  const inFlightQueryRef = useRef<string | null>(null)
  const searchCacheRef = useRef<Map<string, SearchOption[]>>(new Map())
  const sessionTokenRef = useRef<string | null>(null)
  const autocompleteRequestCountRef = useRef(0)

  const getSessionToken = useCallback(() => {
    if (!sessionTokenRef.current) {
      sessionTokenRef.current = createSessionToken()
      autocompleteRequestCountRef.current = 0
    }

    return sessionTokenRef.current
  }, [])

  const resetSession = useCallback(() => {
    sessionTokenRef.current = null
    autocompleteRequestCountRef.current = 0
  }, [])

  // Load recent searches from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_SEARCHES_KEY)
      if (stored) {
        const parsed: RecentSearch[] = JSON.parse(stored)
        const searches: SearchOption[] = parsed
          .filter(item => item.type === 'google_place')
          .map(mapRecentToSearchOption)
        setRecentSearches(searches)
      }
    } catch (err) {
      console.error('Error loading recent searches:', err)
    }
  }, [])

  // Save to recent searches
  const saveToRecentSearches = useCallback((option: SearchOption) => {
    if (option.type !== 'google_place') {
      return
    }

    try {
      const stored = localStorage.getItem(RECENT_SEARCHES_KEY)
      let searches: RecentSearch[] = stored ? JSON.parse(stored) : []

      const optionId = option.placeId

      // Remove if already exists
      searches = searches.filter(s => s.id !== optionId)

      // Add to beginning
      const recentSearch: RecentSearch = {
        id: optionId,
        name: option.name,
        type: option.type,
        timestamp: Date.now(),
      }

      recentSearch.placeId = option.placeId
      recentSearch.description = option.description
      recentSearch.secondaryText = option.secondaryText
      recentSearch.placeTypes = option.placeTypes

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
    // Don't search if input is too short (check trimmed value)
    const trimmedInput = query.trim()
    if (trimmedInput.length < 2) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      pendingQueryRef.current = null
      inFlightQueryRef.current = null
      resetSession()
      setOptions([])
      setLoading(false)
      return
    }

    const language = detectLanguage(trimmedInput)
    const cacheKey = `${language}:${trimmedInput.toLocaleLowerCase()}`
    const cachedOptions = searchCacheRef.current.get(cacheKey)

    if (cachedOptions) {
      setOptions(cachedOptions)
      setLoading(false)
      setError(null)
      return
    }

    if (pendingQueryRef.current === cacheKey || inFlightQueryRef.current === cacheKey) {
      return
    }

    // Clear previous timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    pendingQueryRef.current = cacheKey

    // Reset error
    setError(null)
    setLoading(true)

    // Debounce the search
    debounceTimerRef.current = window.setTimeout(async () => {
      pendingQueryRef.current = null
      inFlightQueryRef.current = cacheKey
      setLoading(true)

      // Create new abort controller
      abortControllerRef.current = new AbortController()
      const sessionToken = getSessionToken()
      autocompleteRequestCountRef.current += 1

      try {
        const response = await http.post<{
          success: boolean
          data: {
            predictions: Array<{
              placeId: string
              name: string
              description: string
              secondaryText?: string
              types?: string[]
            }>
          }
        }>(
          '/google-places/autocomplete',
          {
            input: trimmedInput,
            languageCode: language,
            sessionToken,
          },
          {
            signal: abortControllerRef.current.signal,
          }
        )

        if (response.data.success) {
          const mappedOptions: SearchOption[] = [
            ...response.data.data.predictions.map(place => ({
              id: place.placeId,
              placeId: place.placeId,
              name: place.name,
              description: place.description,
              secondaryText: place.secondaryText,
              placeTypes: place.types,
              type: 'google_place' as const,
            })),
          ]

          searchCacheRef.current.set(cacheKey, mappedOptions)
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
        if (inFlightQueryRef.current === cacheKey) {
          inFlightQueryRef.current = null
          setLoading(false)
        }
      }
    }, SEARCH_DEBOUNCE_MS)
  }, [getSessionToken, resetSession])

  const completeGooglePlaceSession = useCallback(
    (option: SearchOption) => {
      if (option.type !== 'google_place') {
        resetSession()
        return
      }

      const sessionToken = sessionTokenRef.current
      const requestCount = autocompleteRequestCountRef.current
      resetSession()

      if (!sessionToken || requestCount < DETAILS_TERMINATION_REQUEST_THRESHOLD) {
        return
      }

      const language = detectLanguage(option.name || option.description || '')
      void http
        .post('/google-places/details', {
          placeId: option.placeId,
          sessionToken,
          languageCode: language,
        })
        .catch(error => {
          console.info('Google Places session termination skipped:', error)
        })
    },
    [resetSession]
  )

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
      pendingQueryRef.current = null
      inFlightQueryRef.current = null
      resetSession()
    }
  }, [resetSession])

  const resetSearch = useCallback(() => {
    setInputValue('')
    setOptions([])
    setError(null)
    setLoading(false)
    pendingQueryRef.current = null
    inFlightQueryRef.current = null
    resetSession()
  }, [resetSession])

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
    completeGooglePlaceSession,
  }
}
