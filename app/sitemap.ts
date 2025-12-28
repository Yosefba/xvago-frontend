import type { MetadataRoute } from 'next'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://xvago.com'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const locales = ['en', 'he']

  // Static pages
  const staticPages = ['', '/my-bookings', '/my-favorites']

  const staticRoutes = locales.flatMap(locale =>
    staticPages.map(page => ({
      url: `${BASE_URL}/${locale}${page}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: page === '' ? 1.0 : 0.8,
    }))
  )

  // Dynamic hotel/region pages can be added here by fetching from API:
  // const hotels = await fetchAllHotelIds()
  // const hotelRoutes = hotels.flatMap(hotel =>
  //   locales.map(locale => ({
  //     url: `${BASE_URL}/${locale}/hotels/${hotel.slug}`,
  //     lastModified: hotel.updatedAt,
  //     changeFrequency: 'weekly' as const,
  //     priority: 0.7,
  //   }))
  // )

  return [...staticRoutes]
}
