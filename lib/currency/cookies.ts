import { normalizeCurrency } from '@/lib/currency/constants'
import type { CurrencySnapshot } from '@/lib/currency/model'

export const CURRENCY_OVERRIDE_COOKIE_NAME = 'xvago_currency_override'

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
