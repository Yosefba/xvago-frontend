import type { SupportedCurrency } from '@/lib/currency/constants'

export interface CurrencyState {
  selectedCurrency: SupportedCurrency
  currencyRevision: number
}

export interface CurrencySnapshot {
  selectedCurrency: string | null | undefined
}
