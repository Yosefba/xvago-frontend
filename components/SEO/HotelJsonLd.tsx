import type { HotelPageDto } from '@/lib/api/hotels'
import { extractAddressParts, resolveHotelImageUrl, trimDescription } from '@/lib/seo/hotel-seo'

interface HotelJsonLdProps {
  hotel: HotelPageDto
  locale: string
  url: string
}

export function HotelJsonLd({ hotel, locale, url }: HotelJsonLdProps) {
  const baseUrl = new URL(url).origin
  const imageUrls = hotel.images
    ?.map(image => resolveHotelImageUrl(baseUrl, image))
    .filter((image, index, images) => images.indexOf(image) === index)
    .slice(0, 5)
  const { streetAddress, addressLocality, addressCountry } = extractAddressParts(hotel.address)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    '@id': `${url}#hotel`,
    name: hotel.name,
    mainEntityOfPage: url,
    identifier: hotel.hid,
    description: trimDescription(hotel.description?.[0]?.paragraphs?.[0], 300),
    address: {
      '@type': 'PostalAddress',
      streetAddress,
      addressLocality,
      addressCountry,
    },
    starRating: {
      '@type': 'Rating',
      ratingValue: hotel.starRating,
      bestRating: 5,
      worstRating: 1,
    },
    image: imageUrls?.length ? imageUrls : [resolveHotelImageUrl(baseUrl)],
    geo: {
      '@type': 'GeoCoordinates',
      latitude: hotel.latitude,
      longitude: hotel.longitude,
    },
    url,
    hasMap:
      typeof hotel.latitude === 'number' && typeof hotel.longitude === 'number'
        ? `https://www.google.com/maps/search/?api=1&query=${hotel.latitude},${hotel.longitude}`
        : undefined,
    inLanguage: locale,
    amenityFeature:
      hotel.amenities?.flatMap(group =>
        group.features.map(feature => ({
          '@type': 'LocationFeatureSpecification',
          name: feature,
        }))
      ) ?? [],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}
