import type { CurrencySource, SupportedCurrency } from '@/lib/currency/constants'

export type CurrencyUpdateOrigin = 'bootstrap' | 'user_action' | 'backend_response'

export interface CurrencyState {
  selectedCurrency: SupportedCurrency
  currencySource: CurrencySource
  currencyRevision: number
}

export interface CurrencySnapshot {
  selectedCurrency: string | null | undefined
  currencySource?: CurrencySource
}

export interface CurrencyUpdatePayload {
  currency: string | null | undefined
  source?: CurrencySource
}

const CURRENCY_SOURCE_PRIORITY: Record<CurrencySource, number> = {
  unknown: 0,
  default: 1,
  language: 2,
  geo: 3,
  auto_cookie: 4,
  override_cookie: 5,
  profile: 6,
  manual: 7,
}

export function getCurrencySourcePriority(source: CurrencySource): number {
  return CURRENCY_SOURCE_PRIORITY[source] ?? CURRENCY_SOURCE_PRIORITY.unknown
}
