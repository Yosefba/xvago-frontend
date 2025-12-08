'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { chatApi } from '../lib/api/chat';

interface UseAutocompleteReturn {
  suggestions: string[];
  isLoading: boolean;
  error: string | null;
  clearSuggestions: () => void;
}

/**
 * Custom hook for autocomplete functionality with debouncing
 *
 * Features:
 * - Debounced API calls (300ms delay after user stops typing)
 * - Minimum query length of 3 characters
 * - Loading and error states
 * - Automatic cleanup on unmount
 *
 * @param query - The current input text
 * @param debounceMs - Debounce delay in milliseconds (default: 300)
 * @returns Autocomplete state and functions
 */
export function useAutocomplete(query: string, debounceMs = 300): UseAutocompleteReturn {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const clearSuggestions = useCallback(() => {
    setSuggestions([]);
    setError(null);
  }, []);

  const fetchSuggestions = useCallback(async (searchQuery: string) => {
    // Cancel previous request if exists
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Don't fetch if query is too short
    if (!searchQuery || searchQuery.length < 3) {
      setSuggestions([]);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    // Create new abort controller for this request
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const data = await chatApi.getAutocompleteSuggestions(searchQuery);

      // Only update state if this request wasn't aborted
      if (!abortController.signal.aborted) {
        setSuggestions(data.suggestions || []);
      }
    } catch (err) {
      // Only handle error if not aborted
      if (!abortController.signal.aborted) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch suggestions';
        setError(errorMessage);
        setSuggestions([]);
      }
    } finally {
      // Only update loading state if not aborted
      if (!abortController.signal.aborted) {
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    }
  }, []);

  // Debounce the autocomplete requests
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query) {
        fetchSuggestions(query);
      } else {
        // Clear suggestions if query is empty
        setSuggestions([]);
        setError(null);
      }
    }, debounceMs);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [query, debounceMs, fetchSuggestions]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    suggestions,
    isLoading,
    error,
    clearSuggestions,
  };
}
