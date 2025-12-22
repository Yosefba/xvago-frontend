import { parseSearchParams } from '@/lib/search/params'
import { searchHotels } from '@/lib/search/api'
import SearchClient from './search-client'

/**
 * RegionSearchPage - Server Component for SEO
 * Fetches initial hotel results on the server for better SEO and performance
 * Passes data to the client for client-side interactivity
 *
 * Route: /[locale]/country/[countryName]/[regionName]/[regionId]
 * Example: /en/country/Greece/Crete/12345?checkIn=2025-01-15&checkOut=2025-01-20&guests=2
 */
export default async function RegionSearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ regionName: string; regionId: string }>
  searchParams: Promise<Record<string, string | undefined>>
}) {
  const { regionName, regionId } = await params
  const awaitedSearchParams = await searchParams

  // Parse search params using shared helper (DRY - same logic as client)
  const searchCriteria = parseSearchParams(awaitedSearchParams, regionId, regionName)

  // Fetch initial hotel results on the server for SEO
  const initialData = await searchHotels(searchCriteria)

  // Return client component with server-fetched data
  return (
    <SearchClient
      regionId={searchCriteria.regionId}
      regionName={searchCriteria.regionName}
      initialData={initialData}
    />
  )
}
