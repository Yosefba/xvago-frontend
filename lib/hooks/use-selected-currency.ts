'use client'

import type { SupportedCurrency } from '@/lib/currency/constants'
import { useCurrencyStore } from '@/lib/stores/currency-store'

export function useSelectedCurrency(): SupportedCurrency {
  return useCurrencyStore(state => state.selectedCurrency)
}
