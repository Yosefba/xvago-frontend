import {
  DEFAULT_CURRENCY,
  isSupportedCurrency,
  type CurrencySource,
  type SupportedCurrency,
} from '@/lib/currency/constants'
import { getCurrencyFromCountry } from '@/lib/currency/country-map'

interface CurrencyResolutionInput {
  authToken?: string | null
  currencyCookie?: string | null
  countryCode?: string | null
}

export interface CurrencyResolution {
  currency: SupportedCurrency
  source: CurrencySource
}

function decodeBase64Url(value: string): string {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padding = (4 - (normalized.length % 4)) % 4
  const padded = normalized + '='.repeat(padding)

  if (typeof atob === 'function') {
    return atob(padded)
  }

  if (typeof Buffer !== 'undefined') {
    return Buffer.from(padded, 'base64').toString('utf8')
  }

  throw new Error('No base64 decoder available')
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.')
  if (parts.length < 2) return null

  try {
    const payload = decodeBase64Url(parts[1])
    const parsed = JSON.parse(payload) as unknown
    return typeof parsed === 'object' && parsed !== null
      ? (parsed as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}

function readPreferredCurrencyFromToken(token: string | null | undefined): SupportedCurrency | null {
  if (!token) return null

  const payload = decodeJwtPayload(token)
  if (!payload) return null

  const preferredCurrency = payload.preferredCurrency
  if (typeof preferredCurrency !== 'string') {
    return null
  }

  const normalized = preferredCurrency.toUpperCase()
  return isSupportedCurrency(normalized) ? normalized : null
}

function readCurrencyFromCookie(currencyCookie: string | null | undefined): SupportedCurrency | null {
  if (!currencyCookie) return null

  const normalized = currencyCookie.toUpperCase()
  return isSupportedCurrency(normalized) ? normalized : null
}

export function resolveCurrencyContext(input: CurrencyResolutionInput): CurrencyResolution {
  const accountCurrency = readPreferredCurrencyFromToken(input.authToken)
  if (accountCurrency) {
    return {
      currency: accountCurrency,
      source: 'account',
    }
  }

  const cookieCurrency = readCurrencyFromCookie(input.currencyCookie)
  if (cookieCurrency) {
    return {
      currency: cookieCurrency,
      source: 'cookie',
    }
  }

  const geoCurrency = getCurrencyFromCountry(input.countryCode)
  if (geoCurrency) {
    return {
      currency: geoCurrency,
      source: 'geo',
    }
  }

  return {
    currency: DEFAULT_CURRENCY,
    source: 'default',
  }
}

export function readCountryCodeFromHeaders(headers: Headers): string | null {
  return (
    headers.get('cf-ipcountry') ??
    headers.get('x-vercel-ip-country') ??
    headers.get('x-country-code')
  )
}
