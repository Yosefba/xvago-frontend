import type { HotelDto } from '@/lib/api/hotels'
import { buildLocalePath } from '@/lib/seo/locale-paths'
import { buildHotelSlug } from '@/lib/search/hotel-slug'

interface HotelItemListJsonLdProps {
  locale: string
  hotels: HotelDto[]
  searchUrl: string
  maxItems?: number
}

export function HotelItemListJsonLd({
  locale,
  hotels,
  searchUrl,
  maxItems = 20,
}: HotelItemListJsonLdProps) {
  const origin = new URL(searchUrl).origin

  const itemListElement = hotels
    .filter(hotel => Boolean(hotel.hid || hotel.id))
    .slice(0, maxItems)
    .map((hotel, index) => {
      const hotelIdentifier = hotel.hid || hotel.id
      const hotelName = (hotel.name || '').trim() || `Hotel ${hotelIdentifier}`
      const hotelSlug = buildHotelSlug(hotelName, hotelIdentifier)
      const hotelPath = buildLocalePath(`/hotels/${hotelSlug}`, locale)
      const hotelUrl = `${origin}${hotelPath}`

      return {
        '@type': 'ListItem',
        position: index + 1,
        name: hotelName,
        url: hotelUrl,
      }
    })

  if (itemListElement.length === 0) {
    return null
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    mainEntityOfPage: searchUrl,
    numberOfItems: itemListElement.length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement,
    inLanguage: locale,
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}
