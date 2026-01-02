import type { Metadata } from 'next'
import { parseSearchParams } from '@/lib/search/params'
import { searchHotels } from '@/lib/search/api'
import SearchClient from './search-client'

type PageProps = {
  params: Promise<{ locale: string; countryName: string; regionName: string; regionId: string }>
  searchParams: Promise<Record<string, string | undefined>>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, countryName, regionName, regionId } = await params

  const decodedRegion = decodeURIComponent(regionName).replace(/-/g, ' ')
  const decodedCountry = decodeURIComponent(countryName).replace(/-/g, ' ')

  const title = `Hotels in ${decodedRegion}, ${decodedCountry}`
  const description = `Find and book the best hotels in ${decodedRegion}, ${decodedCountry}. Compare prices and amenities with Xvago AI travel assistant.`

  return {
    title,
    description,
    openGraph: {
      title: `${title} | Xvago`,
      description,
      type: 'website',
      locale,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Xvago`,
      description,
    },
    alternates: {
      canonical: `/${locale}/country/${countryName}/${regionName}/${regionId}`,
    },
  }
}

/**
 * RegionSearchPage - Server Component for SEO
 * Fetches initial hotel results on the server for better SEO and performance
 * Passes data to the client for client-side interactivity
 *
 * Route: /[locale]/country/[countryName]/[regionName]/[regionId]
 * Example: /en/country/Greece/Crete/12345?checkIn=2025-01-15&checkOut=2025-01-20&guests=2
 */
export default async function RegionSearchPage({ params, searchParams }: PageProps) {
  const { locale, regionName, regionId } = await params
  const awaitedSearchParams = await searchParams

  // Parse search params using shared helper (DRY - same logic as client)
  const searchCriteria = parseSearchParams(awaitedSearchParams, regionId, regionName)

  // Fetch initial hotel results on the server for SEO
  const initialData = await searchHotels(searchCriteria, locale)

  // Return client component with server-fetched data
  return (
    <SearchClient
      regionId={searchCriteria.regionId}
      regionName={searchCriteria.regionName}
      initialData={initialData}
    />
  )
}
