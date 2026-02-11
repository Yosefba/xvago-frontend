import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getTranslations } from 'next-intl/server'
import { parseSearchParams, type ParsedSearchCriteria } from '@/lib/search/params'
import { searchHotels } from '@/lib/search/api'
import { buildLocalePath } from '@/lib/seo/locale-paths'
import SearchClient from './search-client'
import RegionSearchLoading from './loading'

type PageProps = {
  params: Promise<{ locale: string; countryName: string; regionName: string; regionId: string }>
  searchParams: Promise<Record<string, string | undefined>>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, countryName, regionName, regionId } = await params
  const t = await getTranslations({ locale, namespace: 'pages.regionSearch' })

  const decodedRegion = decodeURIComponent(regionName).replace(/-/g, ' ')
  const decodedCountry = decodeURIComponent(countryName).replace(/-/g, ' ')

  const title = t('titleTemplate', { region: decodedRegion, country: decodedCountry })
  const description = t('descriptionTemplate', { region: decodedRegion, country: decodedCountry })
  const ogSuffix = t('openGraphSuffix')

  return {
    title,
    description,
    openGraph: {
      title: `${title} ${ogSuffix}`,
      description,
      type: 'website',
      locale,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} ${ogSuffix}`,
      description,
    },
    alternates: {
      canonical: buildLocalePath(`/country/${countryName}/${regionName}/${regionId}`, locale),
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
  const searchKey = buildSearchParamsKey(awaitedSearchParams)

  return (
    <Suspense key={`${regionId}:${searchKey}`} fallback={<RegionSearchLoading />}>
      <RegionSearchResults locale={locale} searchCriteria={searchCriteria} />
    </Suspense>
  )
}

async function RegionSearchResults({
  locale,
  searchCriteria,
}: {
  locale: string
  searchCriteria: ParsedSearchCriteria
}) {
  const initialData = await searchHotels(searchCriteria, locale)

  return (
    <SearchClient
      regionId={searchCriteria.regionId}
      regionName={searchCriteria.regionName}
      initialData={initialData}
    />
  )
}

function buildSearchParamsKey(params: Record<string, string | undefined>): string {
  const query = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (typeof value === 'string' && value.length > 0) {
      query.set(key, value)
    }
  }

  return query.toString()
}
