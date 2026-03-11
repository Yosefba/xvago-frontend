import { getLocalizedRegionById } from '@/lib/api/regions'
import { buildLocalePath } from '@/lib/seo/locale-paths'
import { defaultLocale, locales } from '@/i18n/shared'

export type ResolvedRegionLocalization = {
  regionName: string
  countryName: string
  isLocalizedLookupSuccess: boolean
  canonicalCountrySegment?: string
  canonicalRegionSegment?: string
}

export function decodePathSegment(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function decodePathSegmentForMetadata(value: string): string {
  return decodePathSegment(value).replace(/-/g, ' ')
}

function normalizePathSegment(value: string): string {
  return decodePathSegment(value).trim().replace(/\s+/g, ' ').toLocaleLowerCase()
}

function encodePathSegment(value: string): string {
  return encodeURIComponent(value.trim())
}

export function buildSearchQueryString(params: Record<string, string | undefined>): string {
  const query = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (typeof value === 'string' && value.length > 0) {
      query.set(key, value)
    }
  }

  return query.toString()
}

export function buildCanonicalRegionPath(args: {
  locale: string
  regionId: string
  countrySegment: string
  regionSegment: string
}): string {
  const { locale, regionId, countrySegment, regionSegment } = args

  return buildLocalePath(
    `/country/${encodePathSegment(countrySegment)}/${encodePathSegment(regionSegment)}/${regionId}`,
    locale
  )
}

export async function buildRegionLanguageAlternates(args: {
  regionId: string
  fallbackCountrySegment: string
  fallbackRegionSegment: string
}): Promise<Record<string, string>> {
  const { regionId, fallbackCountrySegment, fallbackRegionSegment } = args

  const entries = await Promise.all(
    locales.map(async locale => {
      try {
        const localized = await getLocalizedRegionById(regionId, locale)
        const countrySegment =
          localized.canonicalCountrySegment?.trim() ||
          localized.countryNameLocalized?.trim() ||
          fallbackCountrySegment
        const regionSegment =
          localized.canonicalRegionSegment?.trim() ||
          localized.regionNameLocalized?.trim() ||
          fallbackRegionSegment

        return [locale, buildCanonicalRegionPath({ locale, regionId, countrySegment, regionSegment })]
      } catch {
        return [
          locale,
          buildCanonicalRegionPath({
            locale,
            regionId,
            countrySegment: fallbackCountrySegment,
            regionSegment: fallbackRegionSegment,
          }),
        ]
      }
    })
  )

  const languages: Record<string, string> = Object.fromEntries(entries)
  languages['x-default'] =
    languages[defaultLocale] ??
    buildCanonicalRegionPath({
      locale: defaultLocale,
      regionId,
      countrySegment: fallbackCountrySegment,
      regionSegment: fallbackRegionSegment,
    })

  return languages
}

export function isMalformedRegionUrl(args: {
  currentCountrySegment: string
  currentRegionSegment: string
  canonicalCountrySegment?: string
  canonicalRegionSegment?: string
}): boolean {
  const { currentCountrySegment, currentRegionSegment, canonicalCountrySegment, canonicalRegionSegment } =
    args

  if (!canonicalCountrySegment || !canonicalRegionSegment) {
    return false
  }

  return (
    normalizePathSegment(currentCountrySegment) !== normalizePathSegment(canonicalCountrySegment) ||
    normalizePathSegment(currentRegionSegment) !== normalizePathSegment(canonicalRegionSegment)
  )
}

export async function resolveLocalizedRegionNames(args: {
  regionId: string
  locale: string
  fallbackRegionName: string
  fallbackCountryName: string
}): Promise<ResolvedRegionLocalization> {
  const { regionId, locale, fallbackRegionName, fallbackCountryName } = args

  try {
    const localized = await getLocalizedRegionById(regionId, locale)
    const regionName = localized.regionNameLocalized?.trim()
    const countryName = localized.countryNameLocalized?.trim()
    const canonicalCountrySegment = localized.canonicalCountrySegment?.trim()
    const canonicalRegionSegment = localized.canonicalRegionSegment?.trim()

    if (!regionName || !countryName) {
      return {
        regionName: fallbackRegionName,
        countryName: fallbackCountryName,
        isLocalizedLookupSuccess: false,
        canonicalCountrySegment,
        canonicalRegionSegment,
      }
    }

    return {
      regionName,
      countryName,
      isLocalizedLookupSuccess: true,
      canonicalCountrySegment,
      canonicalRegionSegment,
    }
  } catch {
    return {
      regionName: fallbackRegionName,
      countryName: fallbackCountryName,
      isLocalizedLookupSuccess: false,
    }
  }
}
