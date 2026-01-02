import { getRequestConfig } from 'next-intl/server'

// Supported locales
export const locales = ['en', 'he', 'uk'] as const
export type Locale = (typeof locales)[number]

// Default locale
export const defaultLocale: Locale = 'en'

// RTL languages
export const rtlLocales: Locale[] = ['he']

/**
 * Load messages for the given locale
 */
export default getRequestConfig(async ({ locale }) => {
  // Fallback to default locale if invalid
  const validLocale: Locale = locales.includes(locale as Locale)
    ? (locale as Locale)
    : defaultLocale

  return {
    locale: validLocale,
    messages: (await import(`../messages/${validLocale}.json`)).default,
  }
})
