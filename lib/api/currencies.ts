import { http } from './client'
import { normalizeCurrency, type SupportedCurrency } from '@/lib/currency/constants'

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

export async function getCurrencies(signal?: AbortSignal): Promise<SupportedCurrency[]> {
  const { data } = await http.get<SupportedCurrency[]>('/currencies', {
    ...(signal ? { signal } : {}),
  })

  return normalizeCurrencyList(data)
}
