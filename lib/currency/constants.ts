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

export const CURRENCY_SOURCES = [
  'profile',
  'manual',
  'override_cookie',
  'auto_cookie',
  'geo',
  'language',
  'default',
] as const

type KnownCurrencySource = (typeof CURRENCY_SOURCES)[number]

export type CurrencySource = KnownCurrencySource | 'unknown'

export function isKnownCurrencySource(value: string): value is KnownCurrencySource {
  return CURRENCY_SOURCES.includes(value as KnownCurrencySource)
}

export function normalizeCurrencySource(value: string | null | undefined): CurrencySource {
  if (value == null) return 'default'
  if (typeof value !== 'string') return 'unknown'
  const normalized = value.toLowerCase()
  return isKnownCurrencySource(normalized) ? normalized : 'unknown'
}

export const DEFAULT_CURRENCY: SupportedCurrency = 'EUR'

export function isSupportedCurrency(value: string): value is SupportedCurrency {
  return SUPPORTED_CURRENCIES.includes(value as SupportedCurrency)
}

export function normalizeCurrency(value: string | null | undefined): SupportedCurrency {
  if (!value) return DEFAULT_CURRENCY

  const normalized = value.toUpperCase()
  return isSupportedCurrency(normalized) ? normalized : DEFAULT_CURRENCY
}
