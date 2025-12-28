import type { HotelPageDto } from '@/lib/api/hotels'

interface HotelJsonLdProps {
  hotel: HotelPageDto
  locale: string
  url: string
}

export function HotelJsonLd({ hotel, locale, url }: HotelJsonLdProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    name: hotel.name,
    description: hotel.description?.[0]?.paragraphs?.[0] ?? '',
    address: {
      '@type': 'PostalAddress',
      streetAddress: hotel.address,
    },
    starRating: {
      '@type': 'Rating',
      ratingValue: hotel.starRating,
    },
    image: hotel.images?.[0],
    geo: {
      '@type': 'GeoCoordinates',
      latitude: hotel.latitude,
      longitude: hotel.longitude,
    },
    url,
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
