import { isSupportedCurrency } from '@/lib/currency/constants'

type CurrencyInput = string | null | undefined
type AmountInput = number | string | null | undefined

export interface FormatCurrencyOptions {
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  currencyDisplay?: 'symbol' | 'code'
}

export interface CurrencyParts {
  currencyToken: string
  numberPart: string
  full: string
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
    currencyDisplay: options?.currencyDisplay ?? 'symbol',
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
    const rawCurrencyToken = parts.find(part => part.type === 'currency')?.value
    const currencyToken = rawCurrencyToken || normalizedCurrency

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

/**
 * Low-level formatter that may return null.
 * Prefer `formatCurrency` in UI code when a guaranteed string is required.
 */
export function formatCurrencyAmount(
  amount: AmountInput,
  currency: CurrencyInput,
  locale: string,
  options?: FormatCurrencyOptions
): string | null {
  const parts = formatCurrencyParts(amount, currency, locale, options)
  return parts?.full ?? null
}

/**
 * UI-safe currency formatter that always returns a string.
 * Falls back to ISO + localized number when Intl currency formatting is unavailable.
 */
export function formatCurrency(
  amount: AmountInput,
  currency: CurrencyInput,
  locale: string,
  options?: FormatCurrencyOptions
): string {
  const formatted = formatCurrencyAmount(amount, currency, locale, options)
  if (formatted) return formatted

  const fallbackCurrency = normalizeCurrencyForFallback(currency)
  const fallbackAmount = toFiniteNumber(amount) ?? 0
  const numberPart = formatFallbackNumber(fallbackAmount, locale, options)
  return `${fallbackCurrency} ${numberPart}`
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

function normalizeCurrencyForFallback(currency: CurrencyInput): string {
  const normalized = currency?.trim().toUpperCase()
  return normalized && normalized.length > 0 ? normalized : 'XXX'
}

function formatFallbackNumber(
  amount: number,
  locale: string,
  options?: FormatCurrencyOptions
): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: options?.minimumFractionDigits ?? 0,
    maximumFractionDigits: options?.maximumFractionDigits ?? 2,
  }).format(amount)
}
