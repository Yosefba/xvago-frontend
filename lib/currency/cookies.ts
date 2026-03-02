import { normalizeCurrency } from '@/lib/currency/constants'
import type { CurrencySnapshot } from '@/lib/currency/model'

export const CURRENCY_OVERRIDE_COOKIE_NAME = 'xvago_currency_override'

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365

function decodeCookieValue(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function resolveCurrencySnapshotFromCookies(overrideCookie?: string | null): CurrencySnapshot {
  if (overrideCookie && overrideCookie.length > 0) {
    return {
      selectedCurrency: normalizeCurrency(decodeCookieValue(overrideCookie)),
      currencySource: 'override_cookie',
    }
  }

  return {
    selectedCurrency: undefined,
    currencySource: 'default',
  }
}

interface CookieStoreLike {
  get(name: string): { value: string } | undefined
}

export function resolveCurrencySnapshotFromCookieStore(cookieStore: CookieStoreLike): CurrencySnapshot {
  return resolveCurrencySnapshotFromCookies(cookieStore.get(CURRENCY_OVERRIDE_COOKIE_NAME)?.value)
}

/**
 * Sets the currency override cookie on the frontend domain.
 * This ensures Next.js SSR can read the currency on subsequent requests,
 * regardless of what the backend API domain sets via Set-Cookie.
 */
export function setCurrencyOverrideCookie(currency: string): void {
  if (typeof document === 'undefined') return
  document.cookie = `${CURRENCY_OVERRIDE_COOKIE_NAME}=${encodeURIComponent(currency)}; path=/; max-age=${ONE_YEAR_SECONDS}; SameSite=Lax`
}
