'use client'

import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  isSupportedCurrency,
  DEFAULT_CURRENCY,
  type SupportedCurrency,
} from '@/lib/currency/constants'
import { useCurrencyStore } from '@/lib/stores/currency-store'

/**
 * Source of truth for selected currency on the client:
 * - URL `currency` param when present
 * - persisted user preference otherwise
 */
export function useSelectedCurrency(): SupportedCurrency {
  const searchParams = useSearchParams()
  const storedCurrency = useCurrencyStore(state => state.selectedCurrency)
  const setSelectedCurrency = useCurrencyStore(state => state.setSelectedCurrency)

  const currencyFromUrl = useMemo<SupportedCurrency | null>(() => {
    const raw = searchParams?.get('currency')
    if (!raw) return null
    const normalized = raw.toUpperCase()
    return isSupportedCurrency(normalized) ? normalized : DEFAULT_CURRENCY
  }, [searchParams])

  useEffect(() => {
    if (currencyFromUrl && currencyFromUrl !== storedCurrency) {
      setSelectedCurrency(currencyFromUrl)
    }
  }, [currencyFromUrl, setSelectedCurrency, storedCurrency])

  return currencyFromUrl ?? storedCurrency ?? DEFAULT_CURRENCY
}
