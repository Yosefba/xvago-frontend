export const SUPPORTED_CURRENCIES = [
  'USD',
  'EUR',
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
  'MXN',
  'BRL',
  'NZD',
  'CNY',
  'HKD',
  'SGD',
  'INR',
  'KRW',
  'THB',
  'ZAR',
] as const

export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number]

export const CURRENCY_SOURCES = ['account', 'cookie', 'geo', 'default'] as const

export type CurrencySource = (typeof CURRENCY_SOURCES)[number]

export const DEFAULT_CURRENCY: SupportedCurrency = 'USD'

export const CURRENCY_COOKIE_NAME = 'xvago_currency'
export const CURRENCY_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365

export const CURRENCY_HEADER_NAME = 'x-xvago-currency'
export const CURRENCY_SOURCE_HEADER_NAME = 'x-xvago-currency-source'
export const CURRENCY_PROXY_SECRET_HEADER_NAME = 'x-xvago-proxy-secret'

export function isSupportedCurrency(value: string): value is SupportedCurrency {
  return SUPPORTED_CURRENCIES.includes(value as SupportedCurrency)
}

export function normalizeCurrency(value: string | null | undefined): SupportedCurrency {
  if (!value) return DEFAULT_CURRENCY

  const normalized = value.toUpperCase()
  return isSupportedCurrency(normalized) ? normalized : DEFAULT_CURRENCY
}

export function isKnownCurrencySource(value: string): value is CurrencySource {
  return CURRENCY_SOURCES.includes(value as CurrencySource)
}

export function normalizeCurrencySource(value: string | null | undefined): CurrencySource {
  if (!value) return 'default'

  const normalized = value.toLowerCase()
  return isKnownCurrencySource(normalized) ? normalized : 'default'
}
