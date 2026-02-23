import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import HotelPage from '@/components/HotelPage/HotelPage'
import { HotelJsonLd, BreadcrumbJsonLd } from '@/components/SEO'
import { getHotelPage } from '@/lib/api/hotels'
import { parseHotelSlug, buildHotelSlug } from '@/lib/search/hotel-slug'
import { parseDate, ensureValidDateRange, formatDate } from '@/lib/search/dates'
import { parseOccupancy, serializeOccupancy, DEFAULT_OCCUPANCY } from '@/lib/search/occupancy'
import { buildLocaleAlternates, buildLocalePath } from '@/lib/seo/locale-paths'
import { normalizeCurrency } from '@/lib/currency/constants'

type PageProps = {
  params: Promise<{ locale: string; hotelId: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, hotelId: hotelSlug } = await params
  const { id: hotelId } = parseHotelSlug(hotelSlug)
  const t = await getTranslations({ locale, namespace: 'pages.hotelDetail' })

  if (!hotelId) {
    return { title: t('hotelNotFound') }
  }

  const hotel = await getHotelPage({
    hid: Number(hotelId),
    guests: [{ adults: 2, children: [] }],
    locale,
  })

  if (!hotel) {
    return { title: t('hotelNotFound') }
  }

  const title = hotel.name ?? t('breadcrumb.hotelFallback')
  const description =
    hotel.description?.[0]?.paragraphs?.[0]?.slice(0, 160) ??
    t('descriptionTemplate', {
      name: hotel.name ?? t('breadcrumb.hotelFallback'),
      address: hotel.address ?? '',
      stars: hotel.starRating ?? 0,
    })
  const image = hotel.images?.[0] ?? '/assets/cover.png'
  const canonicalSlug = buildHotelSlug(hotel.name ?? '', hotelId)
  const ogSuffix = t('openGraphSuffix')

  return {
    title,
    description,
    openGraph: {
      title: `${title} ${ogSuffix}`,
      description,
      type: 'website',
      locale,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} ${ogSuffix}`,
      description,
      images: [image],
    },
    alternates: {
      canonical: buildLocalePath(`/hotels/${canonicalSlug}`, locale),
      languages: buildLocaleAlternates(`/hotels/${canonicalSlug}`),
    },
  }
}

/**
 * SSR Hotel Page - Server Component for SEO
 * Fetches hotel data on the server for search engine crawlers
 * Uses default dates (today + 1 night) if not provided
 *
 * Route: /[locale]/hotels/[hotelId]
 * Example: /en/hotels/grand-hotel-123?checkIn=2025-01-15&checkOut=2025-01-16&guests=2
 */
export default async function HotelPageRoute({ params, searchParams }: PageProps) {
  const awaitedParams = await params
  const awaitedSearchParams = await searchParams
  const locale = awaitedParams?.locale || 'en'

  // Parse hotel ID and slug from URL
  const { id: hotelId, slug: slugFromUrl } = parseHotelSlug(awaitedParams?.hotelId)

  if (!hotelId) {
    redirect(`/${locale}`)
  }

  const numericHotelId = Number(hotelId)
  if (!Number.isFinite(numericHotelId)) {
    notFound()
  }

  // Parse search params using shared utilities
  const rawCheckIn =
    typeof awaitedSearchParams.checkIn === 'string' ? awaitedSearchParams.checkIn : null
  const rawCheckOut =
    typeof awaitedSearchParams.checkOut === 'string' ? awaitedSearchParams.checkOut : null
  const rawGuests =
    typeof awaitedSearchParams.guests === 'string' ? awaitedSearchParams.guests : null
  const searchId =
    typeof awaitedSearchParams.searchId === 'string' ? awaitedSearchParams.searchId : undefined
  const rawCurrency =
    typeof awaitedSearchParams.currency === 'string' ? awaitedSearchParams.currency : undefined

  const range = ensureValidDateRange(parseDate(rawCheckIn), parseDate(rawCheckOut))
  const guests = parseOccupancy(rawGuests) ?? DEFAULT_OCCUPANCY
  const checkIn = formatDate(range.checkIn)
  const checkOut = formatDate(range.checkOut)
  const currency = rawCurrency ? normalizeCurrency(rawCurrency) : undefined

  // Get translations for breadcrumbs
  const tBreadcrumb = await getTranslations({ locale, namespace: 'pages.hotelDetail.breadcrumb' })

  // Fetch hotel data on server
  const hotelData = await getHotelPage({
    hid: numericHotelId,
    checkin: checkIn,
    checkout: checkOut,
    guests,
    locale,
  })

  if (!hotelData) {
    notFound()
  }

  // Canonical slug enforcement - redirect if URL slug doesn't match hotel name
  const canonicalSlug = buildHotelSlug(hotelData.name || '', hotelId)
  if (`${slugFromUrl}-${hotelId}` !== canonicalSlug) {
    const qs = new URLSearchParams()
    if (checkIn) qs.set('checkIn', checkIn)
    if (checkOut) qs.set('checkOut', checkOut)
    if (guests) qs.set('guests', serializeOccupancy(guests))
    if (searchId) qs.set('searchId', searchId)
    if (currency) qs.set('currency', currency)
    qs.set('hotelName', hotelData.name || '')

    const queryString = qs.toString()
    redirect(
      queryString
        ? `/${locale}/hotels/${canonicalSlug}?${queryString}`
        : `/${locale}/hotels/${canonicalSlug}`
    )
  }

  const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://xvago.com'
  const hotelPath = buildLocalePath(`/hotels/${canonicalSlug}`, locale)
  const hotelUrl = `${BASE_URL}${hotelPath}`
  const homeUrl = `${BASE_URL}${buildLocalePath('/', locale)}`

  return (
    <>
      <HotelJsonLd hotel={hotelData} locale={locale} url={hotelUrl} />
      <BreadcrumbJsonLd
        items={[
          { name: tBreadcrumb('home'), url: homeUrl },
          { name: hotelData.name ?? tBreadcrumb('hotelFallback'), url: hotelUrl },
        ]}
      />
      <HotelPage
        hotelId={hotelId}
        checkIn={checkIn}
        checkOut={checkOut}
        guests={guests}
        searchId={searchId}
        initialHotel={hotelData}
      />
    </>
  )
}
