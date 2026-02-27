import { normalizeCurrency } from '@/lib/currency/constants'
import type { CurrencySnapshot } from '@/lib/currency/model'

export const CURRENCY_OVERRIDE_COOKIE_NAME = 'xvago_currency_override'
export const CURRENCY_AUTO_COOKIE_NAME = 'xvago_currency_auto'

interface CurrencyCookieValues {
  overrideCookie?: string | null
  autoCookie?: string | null
}

function decodeCookieValue(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function resolveCurrencySnapshotFromCookies({
  overrideCookie,
  autoCookie,
}: CurrencyCookieValues): CurrencySnapshot {
  if (overrideCookie && overrideCookie.length > 0) {
    return {
      selectedCurrency: normalizeCurrency(decodeCookieValue(overrideCookie)),
      currencySource: 'override_cookie',
    }
  }

  if (autoCookie && autoCookie.length > 0) {
    return {
      selectedCurrency: normalizeCurrency(decodeCookieValue(autoCookie)),
      currencySource: 'auto_cookie',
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
  return resolveCurrencySnapshotFromCookies({
    overrideCookie: cookieStore.get(CURRENCY_OVERRIDE_COOKIE_NAME)?.value,
    autoCookie: cookieStore.get(CURRENCY_AUTO_COOKIE_NAME)?.value,
  })
}
