'use client'

import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import Image from 'next/image'
import { useInfiniteQuery } from '@tanstack/react-query'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing'
import { HotelRatingStars } from '@/components/shared/HotelRatingStars'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getSeoRegionHotels, type SeoRegionHotelDto, type SeoRegionHotelsResponse } from '@/lib/api/seo-regions'
import { buildLocalePath } from '@/lib/seo/locale-paths'

type SeoClientProps = {
  regionId: number
  initialData: SeoRegionHotelsResponse
  resultsHeader?: ReactNode
}

const DEFAULT_PAGE_SIZE = 20

function buildInitialInfiniteData(initialData: SeoRegionHotelsResponse) {
  return {
    pages: [initialData],
    pageParams: [initialData.pagination.page],
  }
}

export default function SeoClient({ regionId, initialData, resultsHeader }: SeoClientProps) {
  const locale = useLocale()
  const tList = useTranslations('virtualHotelList')
  const tEmpty = useTranslations('dialogHotelList')
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  const { data, isPending, isFetchingNextPage, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ['seo-region-hotels', regionId, locale],
    initialPageParam: initialData.pagination.page,
    initialData: buildInitialInfiniteData(initialData),
    queryFn: ({ pageParam, signal }) =>
      getSeoRegionHotels(regionId, {
        page: pageParam,
        pageSize: initialData.pagination.pageSize || DEFAULT_PAGE_SIZE,
        locale,
        signal,
      }),
    getNextPageParam: lastPage =>
      lastPage.pagination.page < lastPage.pagination.totalPages
        ? lastPage.pagination.page + 1
        : undefined,
    staleTime: 5 * 60 * 1000,
  })

  const hotels = useMemo(() => data?.pages.flatMap(page => page.hotels) ?? [], [data])

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasNextPage || isFetchingNextPage) return

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          void fetchNextPage()
        }
      },
      { rootMargin: '800px 0px' }
    )

    observer.observe(sentinel)

    return () => observer.disconnect()
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  return (
    <div className="bg-background w-full">
      {resultsHeader}

      <div className="px-2 pb-6 md:px-6">
        {isPending ? (
          <SeoHotelListSkeleton />
        ) : hotels.length === 0 ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
            <h2 className="text-foreground text-lg font-semibold">{tEmpty('emptyTitle')}</h2>
            <p className="text-muted-foreground mt-2 max-w-xl text-sm">{tEmpty('emptyDescription')}</p>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-3">
              {hotels.map(hotel => (
                <SeoHotelCard key={hotel.hid || hotel.id} hotel={hotel} locale={locale} />
              ))}
            </div>

            <div ref={sentinelRef} className="h-10 w-full" aria-hidden />

            {isFetchingNextPage ? (
              <p className="text-muted-foreground pb-2 text-center text-sm">
                {tList('loadingMore')}
              </p>
            ) : !hasNextPage ? (
              <p className="text-muted-foreground pb-2 text-center text-sm">{tList('allLoaded')}</p>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}

function SeoHotelCard({ hotel, locale }: { hotel: SeoRegionHotelDto; locale: string }) {
  const tCard = useTranslations('hotel.rooms.card')
  const hotelName = hotel.name?.trim() || String(hotel.hid || hotel.id)
  const hotelHref = buildLocalePath(hotel.hotelPath, locale)
  const leadImage = hotel.images[0]?.replace('{size}', 'x500')
  const visibleFeatures = hotel.features.slice(0, 5)

  return (
    <Card className="bg-card border-border/70 overflow-hidden rounded-3xl border py-0 shadow-xs">
      <div className="flex flex-col md:flex-row">
        <div className="relative h-[240px] w-full overflow-hidden md:h-auto md:w-80">
          <Link
            href={hotelHref}
            aria-label={tCard('openHotelAria', { hotel: hotelName })}
            className="block h-full w-full"
          >
            {leadImage ? (
              <Image
                src={leadImage}
                alt={hotelName}
                fill
                sizes="(max-width: 768px) 100vw, 320px"
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="bg-muted text-muted-foreground flex h-full w-full items-center justify-center text-sm font-medium">
                {hotelName}
              </div>
            )}
          </Link>

          {hotel.kind ? (
            <div className="bg-background/90 text-foreground absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-sm">
              {hotel.kind}
            </div>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <CardContent className="flex-1 p-4">
            <HotelRatingStars rating={hotel.starRating} size="md" className="mb-2" />

            <h3 className="text-foreground text-xl font-semibold tracking-tight">
              <Link
                href={hotelHref}
                aria-label={tCard('openHotelAria', { hotel: hotelName })}
                className="hover:text-primary transition-colors"
              >
                {hotelName}
              </Link>
            </h3>

            <p className="text-muted-foreground mt-1 text-sm">{hotel.address}</p>

            {visibleFeatures.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {visibleFeatures.map(feature => (
                  <span
                    key={feature}
                    className="bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-[11px] font-medium"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            ) : null}
          </CardContent>

          <div className="border-border/70 flex justify-end border-t p-4">
            <Button asChild className="rounded-xl px-5 text-sm font-semibold">
              <Link href={hotelHref}>{tCard('showAllRooms')}</Link>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}

function SeoHotelListSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="border-border/70 bg-card flex animate-pulse flex-col overflow-hidden rounded-3xl border md:flex-row"
        >
          <div className="bg-muted h-[240px] w-full md:w-80" />
          <div className="flex-1 p-4">
            <div className="bg-muted mb-3 h-4 w-24 rounded-full" />
            <div className="bg-muted mb-3 h-7 w-2/3 rounded-full" />
            <div className="bg-muted mb-5 h-4 w-1/2 rounded-full" />
            <div className="flex flex-wrap gap-2">
              <div className="bg-muted h-6 w-24 rounded-full" />
              <div className="bg-muted h-6 w-20 rounded-full" />
              <div className="bg-muted h-6 w-28 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
