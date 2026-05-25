'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { chatApi } from '../lib/api/chat'

interface UseAutocompleteReturn {
  suggestions: string[]
  clearSuggestions: () => void
}

/**
 * Custom hook for autocomplete functionality with debouncing
 *
 * Features:
 * - Debounced API calls (300ms delay after user stops typing)
 * - Minimum query length of 3 characters
 * - Automatic cleanup on unmount
 *
 * @param query - The current input text
 * @param debounceMs - Debounce delay in milliseconds (default: 300)
 * @returns Autocomplete state and functions
 */
export function useAutocomplete(query: string, debounceMs = 300): UseAutocompleteReturn {
  const [suggestions, setSuggestions] = useState<string[]>([])
  const abortControllerRef = useRef<AbortController | null>(null)

  const clearSuggestions = useCallback(() => {
    setSuggestions([])
  }, [])

  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    // Cancel previous request if exists
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    // Don't fetch if query is too short
    if (!searchQuery || searchQuery.length < 3) {
      setSuggestions([])
      return
    }

    // Create new abort controller for this request
    const abortController = new AbortController()
    abortControllerRef.current = abortController

    try {
      const data = await chatApi.getAutocompleteSuggestions(searchQuery)

      // Only update state if this request wasn't aborted
      if (!abortController.signal.aborted) {
        setSuggestions(data.suggestions || [])
      }
    } catch {
      // Only handle error if not aborted
      if (!abortController.signal.aborted) {
        setSuggestions([])
      }
    } finally {
      if (!abortController.signal.aborted) {
        abortControllerRef.current = null
      }
    }
  }, [])

  // Debounce the autocomplete requests
  useEffect(() => {
    const trimmedQuery = query.trim()

    if (trimmedQuery.length < 3) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
        abortControllerRef.current = null
      }
      setSuggestions([])
      return
    }

    const timeoutId = setTimeout(() => {
      fetchSuggestions(trimmedQuery)
    }, debounceMs)

    return () => {
      clearTimeout(timeoutId)
    }
  }, [query, debounceMs, fetchSuggestions])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  return {
    suggestions,
    clearSuggestions,
  }
}
