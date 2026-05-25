'use client'

import { create } from 'zustand'
import { DEFAULT_CURRENCY, normalizeCurrency } from '@/lib/currency/constants'
import type { CurrencySnapshot, CurrencyState } from '@/lib/currency/model'
import { setCurrencyCookie } from '@/lib/currency/cookies'

interface CurrencyStore extends CurrencyState {
  bootstrapFromSnapshot: (snapshot: CurrencySnapshot) => void
  setSelectedCurrency: (currency: string | null | undefined) => void
  applyResolvedCurrency: (currency: string | null | undefined) => void
}

const INITIAL_CURRENCY_STATE: CurrencyState = {
  selectedCurrency: DEFAULT_CURRENCY,
  currencyRevision: 0,
}

export const useCurrencyStore = create<CurrencyStore>()((set, get) => ({
  ...INITIAL_CURRENCY_STATE,
  bootstrapFromSnapshot: snapshot => {
    const incomingCurrency = snapshot.selectedCurrency
    if (!incomingCurrency) return

    const normalizedCurrency = normalizeCurrency(incomingCurrency)
    if (normalizedCurrency === get().selectedCurrency) {
      return
    }

    set({ selectedCurrency: normalizedCurrency })
  },
  setSelectedCurrency: currency => {
    const normalizedCurrency = normalizeCurrency(currency)
    const current = get()

    if (normalizedCurrency === current.selectedCurrency) {
      return
    }

    setCurrencyCookie(normalizedCurrency)
    set({
      selectedCurrency: normalizedCurrency,
      currencyRevision: current.currencyRevision + 1,
    })
  },
  applyResolvedCurrency: currency => {
    if (!currency) return

    const normalizedCurrency = normalizeCurrency(currency)
    if (normalizedCurrency === get().selectedCurrency) {
      return
    }

    set({ selectedCurrency: normalizedCurrency })
  },
}))
