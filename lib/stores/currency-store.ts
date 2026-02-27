'use client'

import { create } from 'zustand'
import {
  DEFAULT_CURRENCY,
  type CurrencySource,
} from '@/lib/currency/constants'
import {
  applyBackendResolution,
  applyBootstrapSnapshot,
  applyUserConfirmedChange,
} from '@/lib/currency/reducer'
import type { CurrencySnapshot, CurrencyState } from '@/lib/currency/model'

interface CurrencyStore extends CurrencyState {
  bootstrapFromSnapshot: (snapshot: CurrencySnapshot) => void
  adoptBackendResolution: (currency: string | null | undefined, source?: CurrencySource) => void
  confirmUserChange: (currency: string | null | undefined, source?: CurrencySource) => void
}

const INITIAL_CURRENCY_STATE: CurrencyState = {
  selectedCurrency: DEFAULT_CURRENCY,
  currencySource: 'default',
  currencyRevision: 0,
}

function mergeCurrencyState(state: CurrencyStore, nextState: CurrencyState): CurrencyStore {
  if (
    nextState.selectedCurrency === state.selectedCurrency &&
    nextState.currencySource === state.currencySource &&
    nextState.currencyRevision === state.currencyRevision
  ) {
    return state
  }

  return {
    ...state,
    selectedCurrency: nextState.selectedCurrency,
    currencySource: nextState.currencySource,
    currencyRevision: nextState.currencyRevision,
  }
}

export const useCurrencyStore = create<CurrencyStore>()(set => ({
  ...INITIAL_CURRENCY_STATE,
  bootstrapFromSnapshot: snapshot =>
    set(state => mergeCurrencyState(state, applyBootstrapSnapshot(state, snapshot))),
  adoptBackendResolution: (currency, source = 'default') =>
    set(state =>
      mergeCurrencyState(state, applyBackendResolution(state, { currency, source }))
    ),
  confirmUserChange: (currency, source = 'manual') =>
    set(state =>
      mergeCurrencyState(state, applyUserConfirmedChange(state, { currency, source }))
    ),
}))
