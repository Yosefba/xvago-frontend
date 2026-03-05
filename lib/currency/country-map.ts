import type { SupportedCurrency } from '@/lib/currency/constants'

const COUNTRY_TO_CURRENCY_MAP: Record<string, SupportedCurrency> = {
  AE: 'AED',
  AU: 'AUD',
  BR: 'BRL',
  CA: 'CAD',
  CH: 'CHF',
  CN: 'CNY',
  DE: 'EUR',
  DK: 'DKK',
  ES: 'EUR',
  FI: 'EUR',
  FR: 'EUR',
  GB: 'GBP',
  HK: 'HKD',
  IE: 'EUR',
  IL: 'ILS',
  IN: 'INR',
  IT: 'EUR',
  JP: 'JPY',
  KR: 'KRW',
  KW: 'USD',
  MX: 'MXN',
  NL: 'EUR',
  NO: 'NOK',
  NZ: 'NZD',
  PL: 'PLN',
  PT: 'EUR',
  QA: 'USD',
  SA: 'SAR',
  SE: 'SEK',
  SG: 'SGD',
  TH: 'THB',
  TR: 'TRY',
  US: 'USD',
  ZA: 'ZAR',
}

export function getCurrencyFromCountry(countryCode: string | null | undefined): SupportedCurrency | null {
  if (!countryCode) return null

  const normalized = countryCode.toUpperCase()
  return COUNTRY_TO_CURRENCY_MAP[normalized] ?? null
}
