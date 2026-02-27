import {
  normalizeCurrency,
  normalizeCurrencySource,
  type CurrencySource,
} from '@/lib/currency/constants'
import type {
  CurrencySnapshot,
  CurrencyState,
  CurrencyUpdateOrigin,
  CurrencyUpdatePayload,
} from '@/lib/currency/model'
import { getCurrencySourcePriority } from '@/lib/currency/model'

function shouldAcceptUpdate(
  currentSource: CurrencySource,
  incomingSource: CurrencySource,
  origin: CurrencyUpdateOrigin
): boolean {
  if (origin === 'user_action') {
    return true
  }

  return getCurrencySourcePriority(incomingSource) >= getCurrencySourcePriority(currentSource)
}

export function shouldIncrementRevision(
  previousState: CurrencyState,
  nextState: CurrencyState,
  origin: CurrencyUpdateOrigin
): boolean {
  const didCurrencyChange = previousState.selectedCurrency !== nextState.selectedCurrency
  if (!didCurrencyChange) {
    return false
  }

  return origin === 'user_action'
}

function applyTransition(
  state: CurrencyState,
  currency: string | null | undefined,
  source: CurrencySource,
  origin: CurrencyUpdateOrigin
): CurrencyState {
  const nextCurrency = normalizeCurrency(currency)
  const nextSource = normalizeCurrencySource(source)

  if (!shouldAcceptUpdate(state.currencySource, nextSource, origin)) {
    return state
  }

  const nextState: CurrencyState = {
    selectedCurrency: nextCurrency,
    currencySource: nextSource,
    currencyRevision: state.currencyRevision,
  }

  if (shouldIncrementRevision(state, nextState, origin)) {
    nextState.currencyRevision = state.currencyRevision + 1
  }

  if (
    nextState.selectedCurrency === state.selectedCurrency &&
    nextState.currencySource === state.currencySource &&
    nextState.currencyRevision === state.currencyRevision
  ) {
    return state
  }

  return nextState
}

export function applyBootstrapSnapshot(state: CurrencyState, snapshot: CurrencySnapshot): CurrencyState {
  return applyTransition(
    state,
    snapshot.selectedCurrency,
    snapshot.currencySource ?? 'default',
    'bootstrap'
  )
}

export function applyBackendResolution(
  state: CurrencyState,
  payload: CurrencyUpdatePayload
): CurrencyState {
  return applyTransition(state, payload.currency, payload.source ?? 'default', 'backend_response')
}

export function applyUserConfirmedChange(
  state: CurrencyState,
  payload: CurrencyUpdatePayload
): CurrencyState {
  return applyTransition(state, payload.currency, payload.source ?? 'manual', 'user_action')
}
