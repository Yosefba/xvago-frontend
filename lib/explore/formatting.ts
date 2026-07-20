import { getLocalizedCountryName } from '@/i18n/shared'

export function formatScopeLabel(
  city: string | undefined,
  countryCode: string | undefined,
  locale: string
) {
  const countryName = getLocalizedCountryName(countryCode, locale) ?? countryCode
  if (city && countryName) return `${city}, ${countryName}`
  if (countryName) return countryName
  return 'popular destinations'
}
