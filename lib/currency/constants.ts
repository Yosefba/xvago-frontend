export const SUPPORTED_CURRENCIES = [
  'EUR',
  'USD',
  'GBP',
  'ILS',
  'AED',
  'SAR',
  'TRY',
  'CAD',
  'AUD',
  'JPY',
  'CHF',
  'SEK',
  'NOK',
  'DKK',
  'PLN',
] as const

export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number]

export const DEFAULT_CURRENCY: SupportedCurrency = 'EUR'

export function isSupportedCurrency(value: string): value is SupportedCurrency {
  return SUPPORTED_CURRENCIES.includes(value as SupportedCurrency)
}

export function normalizeCurrency(value: string | null | undefined): SupportedCurrency {
  if (!value) return DEFAULT_CURRENCY

  const normalized = value.toUpperCase()
  return isSupportedCurrency(normalized) ? normalized : DEFAULT_CURRENCY
}
