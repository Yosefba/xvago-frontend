'use client'

import { useEffect } from 'react'
import { normalizeCurrency, type SupportedCurrency } from '@/lib/currency/constants'
import { useCurrencyStore } from '@/lib/stores/currency-store'

/**
 * Source of truth for selected currency on the client:
 * - session cookies from backend resolution (override -> auto) when present
 * - otherwise persisted state synced from backend metadata/manual updates
 */
export function useSelectedCurrency(): SupportedCurrency {
  const storedCurrency = useCurrencyStore(state => state.selectedCurrency)
  const setCurrencyFromBackend = useCurrencyStore(state => state.setCurrencyFromBackend)

  useEffect(() => {
    if (typeof document === 'undefined') return

    const cookies = document.cookie.split(';').map(part => part.trim())
    const overrideCookie = cookies.find(cookie => cookie.startsWith('xvago_currency_override='))
    const autoCookie = cookies.find(cookie => cookie.startsWith('xvago_currency_auto='))
    const cookieValue = overrideCookie ?? autoCookie

    if (!cookieValue) return

    const [, rawValue] = cookieValue.split('=')

    let decodedCookieValue = rawValue || ''
    try {
      decodedCookieValue = decodeURIComponent(decodedCookieValue)
    } catch {
      // Ignore malformed cookie values and fall back to normalized default.
    }

    const cookieCurrency = normalizeCurrency(decodedCookieValue)
    if (cookieCurrency !== storedCurrency) {
      const source = overrideCookie ? 'override_cookie' : 'auto_cookie'
      setCurrencyFromBackend(cookieCurrency, source)
    }
  }, [setCurrencyFromBackend, storedCurrency])

  return storedCurrency
}
