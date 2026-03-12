import type { Metadata } from 'next'
import { getHotelPage, type HotelPageDto } from '@/lib/api/hotels'
import { HttpError } from '@/lib/api/client'
import { defaultLocale, locales } from '@/i18n/shared'
import { buildHotelSlug } from '@/lib/search/hotel-slug'
import { DEFAULT_OCCUPANCY } from '@/lib/search/occupancy'
import { buildLocalePath } from '@/lib/seo/locale-paths'
import { buildHotelSeoTitle, resolveHotelImageUrl, trimDescription } from '@/lib/seo/hotel-seo'

type HotelMetadataTranslations = {
  hotelFallback: string
  hotelNotFound: string
  hotelNotFoundDescription: string
  openGraphSuffix: string
  descriptionTemplate: (args: { name: string; address: string; stars: number }) => string
}

type HotelPageFetcher = typeof getHotelPage

type ResolveHotelPageMetadataArgs = {
  locale: string
  hotelId: number | null
  baseUrl: string
  translations: HotelMetadataTranslations
  fetchHotelPage?: HotelPageFetcher
}

type ResolveHotelLocaleAlternatesArgs = {
  hotelId: number
  fetchHotelPage?: HotelPageFetcher
  resolvedHotels?: Partial<Record<string, HotelPageDto | null>>
}

type BuildHotelMetadataArgs = {
  locale: string
  hotelId: number
  hotel: HotelPageDto
  baseUrl: string
  translations: HotelMetadataTranslations
  languageAlternates: Record<string, string>
}

function normalizeText(value?: string | null): string {
  return value?.trim() ?? ''
}

function isNotFoundError(error: unknown): boolean {
  return error instanceof HttpError && error.status === 404
}

function buildHotelDescription(hotel: HotelPageDto, translations: HotelMetadataTranslations): string {
  const fallbackName = translations.hotelFallback

  return (
    trimDescription(hotel.description?.[0]?.paragraphs?.[0]) ||
    translations.descriptionTemplate({
      name: hotel.name ?? fallbackName,
      address: hotel.address ?? '',
      stars: hotel.starRating ?? 0,
    })
  )
}

async function fetchHotelForLocale(
  hotelId: number,
  locale: string,
  fetchHotelPage: HotelPageFetcher
): Promise<HotelPageDto | null> {
  try {
    return await fetchHotelPage({
      hid: hotelId,
      guests: DEFAULT_OCCUPANCY,
      locale,
    })
  } catch (error) {
    if (!isNotFoundError(error)) {
      throw error
    }

    return null
  }
}

export function buildHotelNotFoundMetadata(
  translations: Pick<HotelMetadataTranslations, 'hotelNotFound' | 'hotelNotFoundDescription'>
): Metadata {
  return {
    title: translations.hotelNotFound,
    description: translations.hotelNotFoundDescription,
    robots: {
      index: false,
      follow: false,
    },
  }
}

function buildHotelFallbackMetadata(
  translations: Pick<HotelMetadataTranslations, 'hotelFallback' | 'hotelNotFoundDescription'>
): Metadata {
  return {
    title: translations.hotelFallback,
    description: translations.hotelNotFoundDescription,
  }
}

export function buildHotelMetadata({
  locale,
  hotelId,
  hotel,
  baseUrl,
  translations,
  languageAlternates,
}: BuildHotelMetadataArgs): Metadata {
  const fallbackName = translations.hotelFallback
  const title = buildHotelSeoTitle(hotel, fallbackName)
  const description = buildHotelDescription(hotel, translations)
  const image = resolveHotelImageUrl(baseUrl, hotel.images?.[0])
  const canonicalSlug = buildHotelSlug(hotel.name ?? '', hotelId)
  const canonicalPath = buildLocalePath(`/hotels/${canonicalSlug}`, locale)
  const alternates = {
    canonical: canonicalPath,
    ...(Object.keys(languageAlternates).length > 0 ? { languages: languageAlternates } : {}),
  }
  const socialTitle = `${title} ${translations.openGraphSuffix}`

  return {
    title,
    description,
    alternates,
    openGraph: {
      title: socialTitle,
      description,
      type: 'website',
      locale,
      url: canonicalPath,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [image],
    },
  }
}

export async function resolveHotelLocaleAlternates({
  hotelId,
  fetchHotelPage = getHotelPage,
  resolvedHotels = {},
}: ResolveHotelLocaleAlternatesArgs): Promise<Record<string, string>> {
  const hotelEntries = await Promise.all(
    locales.map(async locale => {
      const hotel =
        locale in resolvedHotels
          ? resolvedHotels[locale]
          : await fetchHotelForLocale(hotelId, locale, fetchHotelPage).catch(() => null)

      if (!hotel) {
        return null
      }

      const slug = buildHotelSlug(hotel.name ?? '', hotelId)
      return [locale, buildLocalePath(`/hotels/${slug}`, locale)] as const
    })
  )

  const languages = hotelEntries.reduce<Record<string, string>>((acc, entry) => {
    if (!entry) {
      return acc
    }

    acc[entry[0]] = entry[1]
    return acc
  }, {})
  const defaultPath = languages[defaultLocale]

  if (defaultPath) {
    languages['x-default'] = defaultPath
  }

  return languages
}

export async function resolveHotelPageMetadata({
  locale,
  hotelId,
  baseUrl,
  translations,
  fetchHotelPage = getHotelPage,
}: ResolveHotelPageMetadataArgs): Promise<Metadata> {
  if (!Number.isFinite(hotelId)) {
    return buildHotelNotFoundMetadata(translations)
  }

  const numericHotelId = hotelId as number
  let hotel: HotelPageDto | null
  try {
    hotel = await fetchHotelForLocale(numericHotelId, locale, fetchHotelPage)
  } catch {
    return buildHotelFallbackMetadata({
      hotelFallback: normalizeText(translations.hotelFallback) || `Hotel ${numericHotelId}`,
      hotelNotFoundDescription: translations.hotelNotFoundDescription,
    })
  }

  if (!hotel) {
    return buildHotelNotFoundMetadata(translations)
  }

  const languageAlternates = await resolveHotelLocaleAlternates({
    hotelId: numericHotelId,
    fetchHotelPage,
    resolvedHotels: {
      [locale]: hotel,
    },
  })

  return buildHotelMetadata({
    locale,
    hotelId: numericHotelId,
    hotel,
    baseUrl,
    translations: {
      ...translations,
      hotelFallback: normalizeText(translations.hotelFallback) || `Hotel ${numericHotelId}`,
    },
    languageAlternates,
  })
}
