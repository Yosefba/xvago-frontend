import type { HotelPageDto } from '@/lib/api/hotels'
import { extractAddressParts, resolveHotelImageUrl, trimDescription } from '@/lib/seo/hotel-seo'

interface HotelJsonLdProps {
  hotel: HotelPageDto
  locale: string
  url: string
  fallbackName?: string
}

export function HotelJsonLd({ hotel, locale, url, fallbackName }: HotelJsonLdProps) {
  const baseUrl = new URL(url).origin
  const imageUrls = hotel.images
    ?.map(image => resolveHotelImageUrl(baseUrl, image))
    .filter((image, index, images) => images.indexOf(image) === index)
    .slice(0, 5)
  const { streetAddress, addressLocality, addressCountry } = extractAddressParts(hotel.address ?? '')
  const hotelName = hotel.name?.trim() || fallbackName?.trim() || `Hotel ${hotel.hotelId ?? hotel.id}`
  const description = trimDescription(hotel.description?.[0]?.paragraphs?.[0], 300)
  const hasCoordinates =
    Number.isFinite(hotel.latitude) && Number.isFinite(hotel.longitude)
  const address =
    streetAddress || addressLocality || addressCountry
      ? {
          '@type': 'PostalAddress',
          ...(streetAddress ? { streetAddress } : {}),
          ...(addressLocality ? { addressLocality } : {}),
          ...(addressCountry ? { addressCountry } : {}),
        }
      : undefined
  const amenityFeature =
    hotel.amenities?.flatMap(group =>
      group.features
        .map(feature => feature.trim())
        .filter(Boolean)
        .map(feature => ({
          '@type': 'LocationFeatureSpecification',
          name: feature,
        }))
    ) ?? []

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    '@id': `${url}#hotel`,
    name: hotelName,
    mainEntityOfPage: url,
    identifier: hotel.hotelId ?? hotel.id,
    ...(description ? { description } : {}),
    ...(address ? { address } : {}),
    ...((hotel.starRating ?? 0) > 0
      ? {
          starRating: {
            '@type': 'Rating',
            ratingValue: hotel.starRating,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    image: imageUrls?.length ? imageUrls : [resolveHotelImageUrl(baseUrl)],
    ...(hasCoordinates
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: hotel.latitude,
            longitude: hotel.longitude,
          },
        }
      : {}),
    url,
    ...(hasCoordinates
      ? {
          hasMap: `https://www.google.com/maps/search/?api=1&query=${hotel.latitude},${hotel.longitude}`,
        }
      : {}),
    inLanguage: locale,
    ...(amenityFeature.length > 0 ? { amenityFeature } : {}),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}
