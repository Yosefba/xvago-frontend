import { http } from './client'
import { normalizeCurrency, type SupportedCurrency } from '@/lib/currency/constants'

export interface CurrenciesResponse {
  data: SupportedCurrency[]
  countryCurrencyMap: Record<string, SupportedCurrency>
}

function normalizeCurrencyList(value: unknown): SupportedCurrency[] {
  if (!Array.isArray(value)) return []

  const seen = new Set<SupportedCurrency>()
  value.forEach(item => {
    if (typeof item !== 'string') return
    const currency = normalizeCurrency(item)
    if (currency === item.trim().toUpperCase()) {
      seen.add(currency)
    }
  })

  return Array.from(seen).sort((left, right) => left.localeCompare(right))
}

function normalizeCountryCurrencyMap(value: unknown): Record<string, SupportedCurrency> {
  if (!value || typeof value !== 'object') return {}

  return Object.entries(value as Record<string, unknown>).reduce<Record<string, SupportedCurrency>>(
    (acc, [countryCode, currencyValue]) => {
      if (typeof currencyValue !== 'string') return acc

      const normalizedCountryCode = countryCode.trim().toUpperCase()
      const normalizedCurrency = normalizeCurrency(currencyValue)
      if (
        /^[A-Z]{2}$/.test(normalizedCountryCode) &&
        normalizedCurrency === currencyValue.trim().toUpperCase()
      ) {
        acc[normalizedCountryCode] = normalizedCurrency
      }

      return acc
    },
    {}
  )
}

export async function getCurrencies(signal?: AbortSignal): Promise<CurrenciesResponse> {
  const { data } = await http.get<CurrenciesResponse>('/currencies', {
    ...(signal ? { signal } : {}),
  })

  return {
    data: normalizeCurrencyList(data?.data),
    countryCurrencyMap: normalizeCountryCurrencyMap(data?.countryCurrencyMap),
  }
}
