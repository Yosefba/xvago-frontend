import {
  CURRENCY_COOKIE_MAX_AGE_SECONDS,
  CURRENCY_COOKIE_NAME,
  isSupportedCurrency,
} from '@/lib/currency/constants'
import type { CurrencySnapshot } from '@/lib/currency/model'

function decodeCookieValue(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function resolveCurrencySnapshotFromCookies(currencyCookie?: string | null): CurrencySnapshot {
  if (currencyCookie && currencyCookie.length > 0) {
    const decoded = decodeCookieValue(currencyCookie).toUpperCase()

    if (isSupportedCurrency(decoded)) {
      return {
        selectedCurrency: decoded,
      }
    }
  }

  return {
    selectedCurrency: undefined,
  }
}

interface CookieStoreLike {
  get(name: string): { value: string } | undefined
}

export function resolveCurrencySnapshotFromCookieStore(cookieStore: CookieStoreLike): CurrencySnapshot {
  return resolveCurrencySnapshotFromCookies(cookieStore.get(CURRENCY_COOKIE_NAME)?.value)
}

export function setCurrencyCookie(currency: string): void {
  if (typeof document === 'undefined') return

  document.cookie = `${CURRENCY_COOKIE_NAME}=${encodeURIComponent(currency)}; path=/; max-age=${CURRENCY_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`
}
