import type { Metadata } from 'next'
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { getTranslations } from 'next-intl/server'
import {
  parseDestinationSearchParams,
  type ParsedDestinationSearchCriteria,
} from '@/lib/search/params'
import { parseDestinationSlug } from '@/lib/search/destination-slug'
import { searchDestinationHotels } from '@/lib/search/api'
import { buildLocalePath } from '@/lib/seo/locale-paths'
import { resolveCurrencySnapshotFromCookieStore } from '@/lib/currency/cookies'
import SearchClient from './search-client'
import DestinationSearchLoading from './loading'

type PageProps = {
  params: Promise<{ locale: string; slug: string }>
  searchParams: Promise<Record<string, string | undefined>>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params
  const t = await getTranslations({ locale, namespace: 'pages.destinationSearch' })

  const { nameFromSlug } = parseDestinationSlug(slug)
  const destinationName = nameFromSlug ?? slug

  const title = t('titleTemplate', { destination: destinationName })
  const description = t('descriptionTemplate', { destination: destinationName })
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
      canonical: buildLocalePath(`/destination/${slug}`, locale),
    },
  }
}

/**
 * DestinationSearchPage - Server Component for SEO
 * Fetches initial hotel results on the server for better SEO and performance
 * Passes data to the client for client-side interactivity
 *
 * Route: /[locale]/destination/[slug]
 * Example: /en/destination/new-york-usa-abc123-def456?checkIn=2025-01-15&checkOut=2025-01-20&guests=2
 */
export default async function DestinationSearchPage({ params, searchParams }: PageProps) {
  const { locale, slug } = await params
  const awaitedSearchParams = await searchParams

  // Parse slug to extract destination ID and name
  const { id: destinationId, nameFromSlug: parsedNameFromSlug } = parseDestinationSlug(slug)

  if (!destinationId) {
    // Handle invalid slug - could return 404 or redirect
    return <div>Invalid destination</div>
  }

  const destinationName = parsedNameFromSlug ?? slug

  // Parse search params using shared helper
  const searchCriteria = parseDestinationSearchParams(
    awaitedSearchParams,
    destinationId,
    destinationName
  )
  const searchKey = buildSearchParamsKey(awaitedSearchParams)

  return (
    <Suspense key={`${slug}:${searchKey}`} fallback={<DestinationSearchLoading />}>
      <DestinationSearchResults locale={locale} searchCriteria={searchCriteria} />
    </Suspense>
  )
}

async function DestinationSearchResults({
  locale,
  searchCriteria,
}: {
  locale: string
  searchCriteria: ParsedDestinationSearchCriteria
}) {
  const cookieStore = await cookies()
  const { selectedCurrency } = resolveCurrencySnapshotFromCookieStore(cookieStore)
  const initialData = await searchDestinationHotels(searchCriteria, locale, selectedCurrency ?? undefined)

  return (
    <SearchClient
      destinationId={searchCriteria.destinationId}
      destinationName={searchCriteria.destinationName}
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
