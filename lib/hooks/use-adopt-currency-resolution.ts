'use client'

import { useEffect } from 'react'
import type { CurrencySource } from '@/lib/currency/constants'
import { useCurrencyStore } from '@/lib/stores/currency-store'

interface CurrencyResolutionInput {
  effectiveCurrency?: string | null
  currencySource?: CurrencySource
}

export function useAdoptCurrencyResolution({
  effectiveCurrency,
  currencySource,
}: CurrencyResolutionInput): void {
  const adoptBackendResolution = useCurrencyStore(state => state.adoptBackendResolution)

  useEffect(() => {
    if (!effectiveCurrency) {
      return
    }

    adoptBackendResolution(effectiveCurrency, currencySource)
  }, [adoptBackendResolution, currencySource, effectiveCurrency])
}
