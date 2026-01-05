import { getRequestConfig } from 'next-intl/server'

// Supported locales
export const locales = ['en', 'he', 'uk'] as const
export type Locale = (typeof locales)[number]

// Default locale
export const defaultLocale: Locale = 'en'

// RTL languages
export const rtlLocales: Locale[] = ['he']

// Helper to check if a locale is RTL
export function isRtlLocale(locale: string): boolean {
  return rtlLocales.includes(locale as Locale)
}

// Get text direction for a locale
export function getDirection(locale: string): 'rtl' | 'ltr' {
  return isRtlLocale(locale) ? 'rtl' : 'ltr'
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
