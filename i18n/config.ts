import 'server-only'

import { getRequestConfig } from 'next-intl/server'
import { defaultLocale, locales, type Locale } from './shared'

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
