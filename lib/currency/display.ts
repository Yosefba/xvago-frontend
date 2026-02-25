import { isSupportedCurrency } from '@/lib/currency/constants'

type CurrencyInput = string | null | undefined
type AmountInput = number | string | null | undefined

export interface FormatCurrencyOptions {
  minimumFractionDigits?: number
  maximumFractionDigits?: number
}

export interface CurrencyParts {
  currencyToken: string
  numberPart: string
  full: string
}

const AMBIGUOUS_CURRENCY_TOKENS: Record<string, string> = {
  USD: 'US$',
  CAD: 'CA$',
  AUD: 'A$',
}

export function isAmbiguousCurrencySymbol(currency: CurrencyInput): boolean {
  if (!currency) return false
  return Object.hasOwn(AMBIGUOUS_CURRENCY_TOKENS, currency.toUpperCase())
}

export function formatCurrencyParts(
  amount: AmountInput,
  currency: CurrencyInput,
  locale: string,
  options?: FormatCurrencyOptions
): CurrencyParts | null {
  const parsedAmount = toFiniteNumber(amount)
  if (parsedAmount === null || !currency) return null

  const normalizedCurrency = currency.trim().toUpperCase()
  const numberFormatter = new Intl.NumberFormat(locale, {
    ...(typeof options?.minimumFractionDigits === 'number'
      ? { minimumFractionDigits: options.minimumFractionDigits }
      : {}),
    ...(typeof options?.maximumFractionDigits === 'number'
      ? { maximumFractionDigits: options.maximumFractionDigits }
      : {}),
  })

  if (!isSupportedCurrency(normalizedCurrency)) {
    const numberPart = numberFormatter.format(parsedAmount)
    return {
      currencyToken: normalizedCurrency,
      numberPart,
      full: `${normalizedCurrency} ${numberPart}`,
    }
  }

  const formatterOptions: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: normalizedCurrency,
    ...(typeof options?.minimumFractionDigits === 'number'
      ? { minimumFractionDigits: options.minimumFractionDigits }
      : {}),
    ...(typeof options?.maximumFractionDigits === 'number'
      ? { maximumFractionDigits: options.maximumFractionDigits }
      : {}),
  }

  try {
    const formatter = new Intl.NumberFormat(locale, formatterOptions)
    const parts = formatter.formatToParts(parsedAmount)
    const ambiguousToken = AMBIGUOUS_CURRENCY_TOKENS[normalizedCurrency]
    const rawCurrencyToken = parts.find(part => part.type === 'currency')?.value
    const currencyToken =
      ambiguousToken ??
      resolvePreferredCurrencyToken(rawCurrencyToken, normalizedCurrency, locale, options)

    if (!currencyToken) {
      const numberPart = numberFormatter.format(parsedAmount)
      return {
        currencyToken: normalizedCurrency,
        numberPart,
        full: `${normalizedCurrency} ${numberPart}`,
      }
    }

    return {
      currencyToken,
      numberPart: parts
        .filter(part => part.type !== 'currency' && part.type !== 'literal')
        .map(part => part.value)
        .join(''),
      full: parts
        .map(part => (part.type === 'currency' ? currencyToken : part.value))
        .join(''),
    }
  } catch {
    return null
  }
}

export function formatCurrencyAmount(
  amount: AmountInput,
  currency: CurrencyInput,
  locale: string,
  options?: FormatCurrencyOptions
): string | null {
  const parts = formatCurrencyParts(amount, currency, locale, options)
  return parts?.full ?? null
}

function toFiniteNumber(value: AmountInput): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }

  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value)
    return Number.isFinite(parsed) ? parsed : null
  }

  return null
}

function resolvePreferredCurrencyToken(
  token: string | undefined,
  currency: string,
  locale: string,
  options?: FormatCurrencyOptions
): string {
  if (!token) return currency
  if (!looksLikeIsoCode(token)) return token

  try {
    const narrowFormatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      ...(typeof options?.minimumFractionDigits === 'number'
        ? { minimumFractionDigits: options.minimumFractionDigits }
        : {}),
      ...(typeof options?.maximumFractionDigits === 'number'
        ? { maximumFractionDigits: options.maximumFractionDigits }
        : {}),
    })
    const narrowToken = narrowFormatter.formatToParts(0).find(part => part.type === 'currency')?.value
    if (narrowToken && !looksLikeIsoCode(narrowToken)) {
      return narrowToken
    }
  } catch {
    // Ignore and fall back to the original token.
  }

  return token
}

function looksLikeIsoCode(token: string): boolean {
  return /^[A-Z]{3}$/.test(token)
}
