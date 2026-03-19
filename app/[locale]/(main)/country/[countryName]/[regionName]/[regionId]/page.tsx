import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Suspense } from 'react'
import { permanentRedirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { BreadcrumbJsonLd, HotelItemListJsonLd } from '@/components/SEO'
import { getSeoRegionHotels } from '@/lib/api/seo-regions'
import { hasExplicitSearchContext, parseSearchParams, type ParsedSearchCriteria } from '@/lib/search/params'
import { searchHotels } from '@/lib/search/api'
import { buildLocalePath } from '@/lib/seo/locale-paths'
import SearchClient from './search-client'
import RegionSearchLoading from './loading'
import RegionSearchHydrator from './region-search-hydrator'
import {
  buildCanonicalRegionPath,
  buildRegionLanguageAlternates,
  buildSearchQueryString,
  decodePathSegment,
  decodePathSegmentForMetadata,
  isMalformedRegionUrl,
  resolveLocalizedRegionNames,
} from './region-localization'

type PageProps = {
  params: Promise<{ locale: string; countryName: string; regionName: string; regionId: string }>
  searchParams: Promise<Record<string, string | undefined>>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, countryName, regionName, regionId } = await params
  const fallbackRegionName = decodePathSegment(regionName)
  const fallbackCountryName = decodePathSegment(countryName)
  const [t, resolved, languageAlternates] = await Promise.all([
    getTranslations({ locale, namespace: 'pages.regionSearch' }),
    resolveLocalizedRegionNames({
      regionId,
      locale,
      fallbackRegionName,
      fallbackCountryName,
    }),
    buildRegionLanguageAlternates({
      regionId,
      fallbackCountrySegment: fallbackCountryName,
      fallbackRegionSegment: fallbackRegionName,
    }),
  ])
  const metadataRegionName = resolved.isLocalizedLookupSuccess
    ? resolved.regionName
    : decodePathSegmentForMetadata(regionName)
  const metadataCountryName = resolved.isLocalizedLookupSuccess
    ? resolved.countryName
    : decodePathSegmentForMetadata(countryName)

  const title = t('titleTemplate', { region: metadataRegionName, country: metadataCountryName })
  const description = t('descriptionTemplate', {
    region: metadataRegionName,
    country: metadataCountryName,
  })
  const ogSuffix = t('openGraphSuffix')
  const canonical =
    resolved.canonicalCountrySegment && resolved.canonicalRegionSegment
      ? buildCanonicalRegionPath({
          locale,
          regionId,
          countrySegment: resolved.canonicalCountrySegment,
          regionSegment: resolved.canonicalRegionSegment,
        })
      : buildLocalePath(`/country/${countryName}/${regionName}/${regionId}`, locale)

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
      canonical,
      languages: languageAlternates,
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
  const { locale, countryName, regionName, regionId } = await params
  const awaitedSearchParams = await searchParams
  const numericRegionId = Number.parseInt(regionId, 10)
  const regionTranslationsPromise = getTranslations({ locale, namespace: 'pages.regionSearch' })
  const breadcrumbTranslationsPromise = getTranslations({
    locale,
    namespace: 'pages.hotelDetail.breadcrumb',
  })

  const fallbackRegionName = decodePathSegment(regionName)
  const fallbackCountryName = decodePathSegment(countryName)
  const resolved = await resolveLocalizedRegionNames({
    regionId,
    locale,
    fallbackRegionName,
    fallbackCountryName,
  })
  const canonicalCountrySegment = resolved.canonicalCountrySegment
  const canonicalRegionSegment = resolved.canonicalRegionSegment

  if (
    canonicalCountrySegment &&
    canonicalRegionSegment &&
    isMalformedRegionUrl({
      currentCountrySegment: countryName,
      currentRegionSegment: regionName,
      canonicalCountrySegment,
      canonicalRegionSegment,
    })
  ) {
    const canonicalPath = buildCanonicalRegionPath({
      locale,
      regionId,
      countrySegment: canonicalCountrySegment,
      regionSegment: canonicalRegionSegment,
    })
    const query = buildSearchQueryString(awaitedSearchParams)
    const destination = query ? `${canonicalPath}?${query}` : canonicalPath

    permanentRedirect(destination)
  }

  const mode = hasExplicitSearchContext(awaitedSearchParams) ? 'search' : 'seo'
  const searchCriteria =
    mode === 'search'
      ? parseSearchParams(awaitedSearchParams, regionId, resolved.regionName)
      : null
  const searchKey = buildSearchParamsKey(awaitedSearchParams)
  const searchInitialDataPromise =
    mode === 'search' && searchCriteria ? searchHotels(searchCriteria, locale) : null
  const seoInitialDataPromise =
    mode === 'seo' ? getSeoRegionHotels(numericRegionId, { locale }) : null
  const [tRegion, tBreadcrumb] = await Promise.all([
    regionTranslationsPromise,
    breadcrumbTranslationsPromise,
  ])
  const headingRegionName = resolved.isLocalizedLookupSuccess
    ? resolved.regionName
    : decodePathSegmentForMetadata(regionName)
  const headingCountryName = resolved.isLocalizedLookupSuccess
    ? resolved.countryName
    : decodePathSegmentForMetadata(countryName)
  const headingText = tRegion('titleTemplate', {
    region: headingRegionName,
    country: headingCountryName,
  })
  const resultsHeading = (
    <section aria-label="region-seo-heading" className="px-4 pt-3 pb-1 md:px-6">
      <h1 className="text-muted-foreground text-sm font-medium md:text-base">{headingText}</h1>
    </section>
  )
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://xvago.com'
  const homeUrl = `${baseUrl}${buildLocalePath('/', locale)}`
  const regionCanonicalPath =
    canonicalCountrySegment && canonicalRegionSegment
      ? buildCanonicalRegionPath({
          locale,
          regionId,
          countrySegment: canonicalCountrySegment,
          regionSegment: canonicalRegionSegment,
        })
      : buildLocalePath(`/country/${countryName}/${regionName}/${regionId}`, locale)
  const regionCanonicalUrl = `${baseUrl}${regionCanonicalPath}`

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: tBreadcrumb('home'), url: homeUrl },
          { name: headingText, url: regionCanonicalUrl },
        ]}
      />
      <RegionSearchHydrator
        regionId={numericRegionId}
        regionNameLocalized={resolved.regionName}
        countryNameLocalized={resolved.countryName}
        canonicalCountrySegment={canonicalCountrySegment}
        canonicalRegionSegment={canonicalRegionSegment}
      />
      <Suspense
        key={`${regionId}:${searchKey}`}
        fallback={<RegionSearchLoading resultsHeader={resultsHeading} />}
      >
        {mode === 'search' ? (
          <RegionSearchResults
            initialDataPromise={searchInitialDataPromise!}
            locale={locale}
            regionCanonicalUrl={regionCanonicalUrl}
            searchCriteria={searchCriteria!}
            localizedRegionName={resolved.regionName}
            resultsHeader={resultsHeading}
          />
        ) : (
          <RegionSeoResults
            initialDataPromise={seoInitialDataPromise!}
            locale={locale}
            regionCanonicalUrl={regionCanonicalUrl}
            regionId={numericRegionId}
            resultsHeader={resultsHeading}
          />
        )}
      </Suspense>
    </>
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

async function RegionSearchResults({
  initialDataPromise,
  locale,
  regionCanonicalUrl,
  searchCriteria,
  localizedRegionName,
  resultsHeader,
}: {
  initialDataPromise: ReturnType<typeof searchHotels>
  locale: string
  regionCanonicalUrl: string
  searchCriteria: ParsedSearchCriteria
  localizedRegionName: string
  resultsHeader: ReactNode
}) {
  const initialData = await initialDataPromise

  return (
    <>
      <HotelItemListJsonLd locale={locale} hotels={initialData.hotels} searchUrl={regionCanonicalUrl} />
      <SearchClient
        mode="search"
        regionId={searchCriteria.regionId}
        regionNameLocalized={localizedRegionName}
        initialData={initialData}
        resultsHeader={resultsHeader}
      />
    </>
  )
}

async function RegionSeoResults({
  initialDataPromise,
  locale,
  regionCanonicalUrl,
  regionId,
  resultsHeader,
}: {
  initialDataPromise: ReturnType<typeof getSeoRegionHotels>
  locale: string
  regionCanonicalUrl: string
  regionId: number
  resultsHeader: ReactNode
}) {
  const initialData = await initialDataPromise

  return (
    <>
      <HotelItemListJsonLd locale={locale} hotels={initialData.hotels} searchUrl={regionCanonicalUrl} />
      <SearchClient
        mode="seo"
        regionId={regionId}
        initialData={initialData}
        resultsHeader={resultsHeader}
      />
    </>
  )
}
