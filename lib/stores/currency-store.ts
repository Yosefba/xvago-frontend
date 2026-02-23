'use client'

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import {
  DEFAULT_CURRENCY,
  normalizeCurrency,
  type SupportedCurrency,
} from '@/lib/currency/constants'

interface CurrencyState {
  selectedCurrency: SupportedCurrency
  setSelectedCurrency: (currency: string) => void
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    set => ({
      selectedCurrency: DEFAULT_CURRENCY,
      setSelectedCurrency: (currency: string) =>
        set({
          selectedCurrency: normalizeCurrency(currency),
        }),
    }),
    {
      name: 'xvago-selected-currency',
      storage: createJSONStorage(() => localStorage),
      partialize: state => ({ selectedCurrency: state.selectedCurrency }),
    }
  )
)
