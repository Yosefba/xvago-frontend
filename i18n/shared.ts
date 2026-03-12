// Shared i18n helpers safe for both client and server modules.

// Supported locales
export const locales = ['en', 'he', 'uk', 'cs', 'ar', 'de', 'es', 'fr'] as const
export type Locale = (typeof locales)[number]

// Default locale
export const defaultLocale: Locale = 'en'

// RTL languages
export const rtlLocales: Locale[] = ['he', 'ar']

export const localeTranslationKeys: Record<Locale, string> = {
  en: 'languageEnglish',
  he: 'languageHebrew',
  uk: 'languageUkrainian',
  cs: 'languageCzech',
  ar: 'languageArabic',
  de: 'languageGerman',
  es: 'languageSpanish',
  fr: 'languageFrench',
}

export function getLocaleDisplayName(
  locale: Locale,
  translate: (key: string) => string
): string {
  return translate(localeTranslationKeys[locale])
}

export function getLocaleOptions(
  translate: (key: string) => string
): Array<{ code: Locale; label: string }> {
  return locales.map(locale => ({
    code: locale,
    label: getLocaleDisplayName(locale, translate),
  }))
}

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
