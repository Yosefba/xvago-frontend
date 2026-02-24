'use client'

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import {
  DEFAULT_CURRENCY,
  normalizeCurrency,
  normalizeCurrencySource,
  type CurrencySource,
  type SupportedCurrency,
} from '@/lib/currency/constants'

interface CurrencyState {
  selectedCurrency: SupportedCurrency
  currencySource: CurrencySource
  searchRefreshToken: number
  setSelectedCurrency: (currency: string) => void
  setCurrencyFromBackend: (currency: string, source?: CurrencySource) => void
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    set => ({
      selectedCurrency: DEFAULT_CURRENCY,
      currencySource: 'default',
      searchRefreshToken: 0,
      setSelectedCurrency: (currency: string) =>
        set(state => {
          const nextCurrency = normalizeCurrency(currency)
          const didChange = nextCurrency !== state.selectedCurrency
          if (!didChange && state.currencySource === 'manual') return state

          return {
            selectedCurrency: nextCurrency,
            currencySource: 'manual',
            searchRefreshToken: didChange ? state.searchRefreshToken + 1 : state.searchRefreshToken,
          }
        }),
      setCurrencyFromBackend: (currency: string, source: CurrencySource = 'default') =>
        set(state => {
          const normalizedSource = normalizeCurrencySource(source)
          const nextCurrency = normalizeCurrency(currency)
          const didChange = nextCurrency !== state.selectedCurrency
          const shouldRefresh = normalizedSource === 'manual' && didChange
          if (!didChange && state.currencySource === normalizedSource) return state

          return {
            selectedCurrency: nextCurrency,
            currencySource: normalizedSource,
            searchRefreshToken: shouldRefresh
              ? state.searchRefreshToken + 1
              : state.searchRefreshToken,
          }
        }),
    }),
    {
      name: 'xvago-selected-currency',
      storage: createJSONStorage(() => localStorage),
      partialize: state => ({
        selectedCurrency: state.selectedCurrency,
        currencySource: state.currencySource,
      }),
    }
  )
)
