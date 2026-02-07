import { getRequestConfig } from 'next-intl/server'

// Supported locales
export const locales = ['en', 'he', 'uk', 'cs', 'ar'] as const
export type Locale = (typeof locales)[number]

// Default locale
export const defaultLocale: Locale = 'en'

// RTL languages
export const rtlLocales: Locale[] = ['he', 'ar']

// Helper to check if a locale is RTL
export function isRtlLocale(locale: string): boolean {
  return rtlLocales.includes(locale as Locale)
}

// Get text direction for a locale
export function getDirection(locale: string): 'rtl' | 'ltr' {
  return isRtlLocale(locale) ? 'rtl' : 'ltr'
}

/**
 * Get localized country name from ISO country code
 * @param countryCode - ISO 3166-1 alpha-2 country code (e.g., 'US', 'IL')
 * @param locale - The locale to use for the country name
 * @returns Localized country name, or the original code if conversion fails
 */
export function getLocalizedCountryName(
  countryCode: string | null | undefined,
  locale: string
): string | null {
  if (!countryCode) return null

  try {
    const displayNames = new Intl.DisplayNames([locale], { type: 'region' })
    return displayNames.of(countryCode.toUpperCase()) ?? countryCode
  } catch {
    // Fallback to original code if conversion fails
    return countryCode
  }
}

/**
 * Load messages for the given locale
 */
export default getRequestConfig(async ({ requestLocale }) => {
  // requestLocale is a Promise in the new API
  const requested = await requestLocale

  // Fallback to default locale if invalid
  const validLocale: Locale = locales.includes(requested as Locale)
    ? (requested as Locale)
    : defaultLocale

  return {
    locale: validLocale,
    messages: (await import(`../messages/${validLocale}.json`)).default,
  }
})
