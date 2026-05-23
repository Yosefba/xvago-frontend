'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BedDouble,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  Globe2,
  ImageIcon,
  Info,
  MapPin,
  Navigation,
  Phone,
  Star,
  Ticket,
  Utensils,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useExplore, useExplorePlace } from '@/hooks/useExplore'
import type { ExploreAttraction, ExploreImage, ExploreRelatedItem } from '@/lib/api/explore'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const tabs = [
  { id: 'things_to_do', label: 'Things to do', icon: Compass, active: true },
  { id: 'stays', label: 'Stays', icon: BedDouble, active: false },
  { id: 'restaurants', label: 'Restaurants', icon: Utensils, active: false },
  { id: 'events', label: 'Events', icon: CalendarDays, active: false },
  { id: 'guides', label: 'Guides', icon: BookOpen, active: false },
] as const

const attractionSections = [
  { id: 'overview', label: 'Overview' },
  { id: 'activities', label: 'Activities' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'location', label: 'Location' },
] as const

export default function ExploreClient() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const city = searchParams.get('city') ?? undefined
  const country = searchParams.get('country') ?? undefined
  const scopeType = city && country ? 'city' : country ? 'country' : 'global'
  const pageParam = searchParams.get('page')
  const productPageParam = searchParams.get('productPage')
  const page = parsePositivePage(pageParam)
  const selectedPlaceId = searchParams.get('place') ?? undefined
  const productPage = selectedPlaceId ? parsePositivePage(productPageParam) : 1
  const previousScopeKey = useRef<string | undefined>(undefined)
  const pageSize = 12

  const updateExploreParams = (
    updates: Record<string, string | number | undefined | null>,
    mode: 'push' | 'replace' = 'push'
  ) => {
    const params = new URLSearchParams(searchParams.toString())
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '' || value === 1) {
        params.delete(key)
        return
      }
      params.set(key, String(value))
    })
    const queryString = params.toString()
    const href = queryString ? `${pathname}?${queryString}` : pathname
    router[mode](href, { scroll: false })
  }

  useEffect(() => {
    if ((pageParam && page === 1) || (!selectedPlaceId && productPageParam)) {
      updateExploreParams({ page: page === 1 ? undefined : page, productPage: undefined }, 'replace')
    }
  }, [page, pageParam, productPageParam, selectedPlaceId])

  useEffect(() => {
    if (productPageParam && productPage === 1) {
      updateExploreParams({ productPage: undefined }, 'replace')
    }
  }, [productPage, productPageParam])

  useEffect(() => {
    const scopeKey = `${scopeType}:${city ?? ''}:${country ?? ''}`
    if (previousScopeKey.current && previousScopeKey.current !== scopeKey) {
      updateExploreParams({ page: undefined, place: undefined, productPage: undefined }, 'replace')
    }
    previousScopeKey.current = scopeKey
  }, [city, country, scopeType])

  const query = useExplore({
    category: 'things_to_do',
    scopeType,
    city,
    country,
    page,
    pageSize,
  })

  const items = query.data?.groups.things_to_do ?? []
  const selectedAttraction = useMemo(
    () => items.find(item => item.placeId === selectedPlaceId),
    [items, selectedPlaceId]
  )
  const pagination = query.data?.pagination
  const scopeLabel = formatScopeLabel(query.data?.scopeUsed.city ?? city, query.data?.scopeUsed.country ?? country)

  useEffect(() => {
    if (!pagination || pagination.totalPages === 0 || page <= pagination.totalPages) return
    updateExploreParams({ page: pagination.totalPages }, 'replace')
  }, [page, pagination?.totalPages])

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b bg-background/95 px-4 py-5 backdrop-blur md:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Explore</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {scopeLabel ? `Attractions and experiences for ${scopeLabel}` : 'Attractions and experiences'}
            </p>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {tabs.map(tab => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  type="button"
                  disabled={!tab.active}
                  className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-md border px-3 text-sm font-medium ${
                    tab.active
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border text-muted-foreground opacity-70'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6 md:px-8">
        {query.isLoading ? (
          <ExploreSkeleton />
        ) : query.error ? (
          <StateMessage title="Explore is unavailable" body="Please try again in a moment." />
        ) : items.length === 0 ? (
          <StateMessage title="No attractions found yet" body="Try a broader city or country." />
        ) : (
          <>
            {query.data && query.data.fallbackLevel > 0 ? (
              <div className="mb-4 rounded-md border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                Showing {query.data.scopeUsed.type} results because the original scope was sparse.
              </div>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map(item => (
                <AttractionCard
                  key={item.id}
                  item={item}
                  onOpen={() => updateExploreParams({ place: item.placeId, productPage: undefined })}
                />
              ))}
            </div>
            {pagination && pagination.totalPages > 1 ? (
              <div className="mt-6 flex items-center justify-between gap-3 border-t pt-4">
                <p className="text-muted-foreground text-sm">
                  Page {pagination.page} of {pagination.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!pagination.hasPreviousPage || query.isFetching}
                    onClick={() =>
                      updateExploreParams({
                        page: Math.max(1, pagination.page - 1),
                        place: undefined,
                        productPage: undefined,
                      })
                    }
                    className="inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={!pagination.hasNextPage || query.isFetching}
                    onClick={() =>
                      updateExploreParams({
                        page: pagination.page + 1,
                        place: undefined,
                        productPage: undefined,
                      })
                    }
                    className="inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </section>

      <AttractionDialog
        attraction={selectedAttraction}
        fallbackPlaceId={selectedPlaceId}
        open={Boolean(selectedPlaceId)}
        onOpenChange={open => {
          if (!open) updateExploreParams({ place: undefined, productPage: undefined })
        }}
        productPage={productPage}
        onProductPageChange={nextPage => updateExploreParams({ productPage: nextPage })}
        request={{ scopeType, city, country }}
      />
    </main>
  )
}

function AttractionCard({ item, onOpen }: { item: ExploreAttraction; onOpen: () => void }) {
  const images = normalizeImages(item)

  return (
    <button type="button" onClick={onOpen} className="group block h-full text-left">
      <article className="flex h-full flex-col overflow-hidden rounded-lg border bg-card transition-colors hover:border-foreground/50">
        <AttractionMedia item={item} images={images} />
        <div className="flex flex-1 flex-col gap-2 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-normal">
              {formatKind(item.kind)}
            </span>
            {item.productCount > 0 ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Ticket className="h-3.5 w-3.5" />
                {item.productCount}
              </span>
            ) : null}
          </div>
          <h2 className="line-clamp-2 text-base font-semibold">{item.title}</h2>
          {item.locationLabel ? (
            <p className="text-muted-foreground flex items-center gap-1 text-sm">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">{item.locationLabel}</span>
            </p>
          ) : null}
          <AttractionMeta item={item} />
          {item.subtitle ? (
            <p className="text-muted-foreground line-clamp-2 text-sm">{item.subtitle}</p>
          ) : null}
          <div className="mt-auto pt-1">
            <span className="text-sm font-medium">Open options</span>
          </div>
        </div>
      </article>
    </button>
  )
}

function AttractionDialog({
  attraction,
  fallbackPlaceId,
  open,
  onOpenChange,
  productPage,
  onProductPageChange,
  request,
}: {
  attraction?: ExploreAttraction
  fallbackPlaceId?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  productPage: number
  onProductPageChange: (page: number) => void
  request: { scopeType: 'city' | 'country' | 'global'; city?: string; country?: string }
}) {
  const [loadedProducts, setLoadedProducts] = useState<ExploreRelatedItem[]>([])
  const placeId = attraction?.placeId ?? fallbackPlaceId
  const detail = useExplorePlace(placeId, {
    ...request,
    page: productPage,
    pageSize: 8,
  })
  const place = detail.data?.place ?? attraction
  const products = loadedProducts.length ? loadedProducts : detail.data?.related.products ?? place?.productPreview ?? []
  const productPagination = detail.data?.pagination.products

  useEffect(() => {
    if (open) {
      setLoadedProducts([])
    }
  }, [open, placeId])

  useEffect(() => {
    const nextProducts = detail.data?.related.products
    if (!nextProducts?.length) return

    setLoadedProducts(current => {
      if (productPage === 1) return nextProducts
      const seen = new Set(current.map(item => item.id))
      return [...current, ...nextProducts.filter(item => !seen.has(item.id))]
    })
  }, [detail.data?.related.products, productPage])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-hidden p-0 sm:max-w-6xl">
        <div className="flex max-h-[88vh] flex-col">
          <DialogHeader className="border-b px-5 py-4 text-left">
            <DialogTitle className="pr-8 text-xl">{place?.title ?? 'Attraction'}</DialogTitle>
            <DialogDescription>
              {place?.locationLabel ?? 'Products and travel ideas related to this attraction'}
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-y-auto px-5 py-4">
            {!place && detail.isLoading ? (
              <DetailSkeleton />
            ) : !place ? (
              <StateMessage title="Attraction unavailable" body="Please try another attraction." />
            ) : (
              <div className="space-y-6">
                <AttractionGallery item={place} />
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
                  <AttractionMeta item={place} />
                  {detail.isFetching ? <span className="text-xs">Refreshing...</span> : null}
                </div>

                <AttractionSectionNav />
                <AttractionOverview item={place} />
                <ActivitiesPanel
                  loading={detail.isLoading && products.length === 0}
                  fetching={detail.isFetching}
                  products={products}
                  pagination={productPagination}
                  onShowMore={() => onProductPageChange(productPage + 1)}
                />
                <ReviewsPanel item={place} />
                <LocationPanel item={place} />
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function AttractionSectionNav() {
  function scrollToSection(id: string) {
    document.getElementById(`attraction-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <nav className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
      <div className="flex gap-5 overflow-x-auto">
        {attractionSections.map(section => (
          <button
            key={section.id}
            type="button"
            onClick={() => scrollToSection(section.id)}
            className="h-11 shrink-0 border-b-2 border-transparent px-1 text-sm font-medium text-muted-foreground hover:border-foreground hover:text-foreground"
          >
            {section.label}
          </button>
        ))}
      </div>
    </nav>
  )
}

function AttractionOverview({ item }: { item: ExploreAttraction }) {
  const hasDetails = Boolean(
    item.details?.addressLines?.length ||
      item.details?.websiteUrl ||
      item.details?.phone ||
      item.details?.openingHours ||
      item.details?.admissionRequired !== undefined
  )

  return (
    <section id="attraction-overview" className="scroll-mt-14 space-y-5">
      {item.subtitle ? (
        <div className="space-y-2">
          <h3 className="text-base font-semibold">Overview</h3>
          <p className="text-muted-foreground text-sm leading-6">{item.subtitle}</p>
        </div>
      ) : null}
      {hasDetails ? <UsefulDetailsGrid item={item} /> : null}
      {!item.subtitle && !hasDetails ? (
        <div className="rounded-md border bg-muted/30 p-4 text-sm text-muted-foreground">
          Useful details are still being prepared for this attraction.
        </div>
      ) : null}
    </section>
  )
}

function UsefulDetailsGrid({ item }: { item: ExploreAttraction }) {
  const details = item.details

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {details?.addressLines?.length ? (
        <DetailBlock icon={MapPin} title="Address">
          <div className="space-y-0.5">
            {details.addressLines.map(line => (
              <p key={line}>{line}</p>
            ))}
          </div>
          {details.directionsUrl ? (
            <a href={details.directionsUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-medium">
              Get directions
              <ChevronRight className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </DetailBlock>
      ) : null}

      <div className="space-y-5">
        {details?.websiteUrl ? (
          <DetailBlock icon={Globe2} title="Website">
            <a href={details.websiteUrl} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1 truncate">
              <span className="truncate">{formatHost(details.websiteUrl)}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </DetailBlock>
        ) : null}
        {details?.phone ? (
          <DetailBlock icon={Phone} title="Phone">
            <a href={`tel:${details.phone}`} className="inline-flex max-w-full truncate">
              {details.phone}
            </a>
          </DetailBlock>
        ) : null}
        {details?.admissionRequired !== undefined ? (
          <DetailBlock icon={Info} title="Admission">
            <p>{details.admissionRequired ? 'Admission may be required' : 'Free to enter'}</p>
          </DetailBlock>
        ) : null}
      </div>

      {details?.openingHours ? (
        <DetailBlock icon={Clock} title="Hours of operation">
          <p className="font-medium text-emerald-600">{details.openingHours.summary ?? 'Available'}</p>
          <div className="mt-1 space-y-0.5">
            {details.openingHours.lines.slice(0, 8).map(line => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </DetailBlock>
      ) : null}
    </div>
  )
}

function DetailBlock({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
}) {
  return (
    <div className="grid grid-cols-[18px_1fr] gap-2 text-sm">
      <Icon className="mt-0.5 h-4 w-4 text-muted-foreground" />
      <div>
        <p className="font-semibold">{title}</p>
        <div className="mt-1 text-muted-foreground">{children}</div>
      </div>
    </div>
  )
}

function ActivitiesPanel({
  loading,
  fetching,
  products,
  pagination,
  onShowMore,
}: {
  loading: boolean
  fetching: boolean
  products: ExploreRelatedItem[]
  pagination?: {
    page: number
    pageSize: number
    totalItems: number
    totalPages: number
    hasNextPage: boolean
    hasPreviousPage: boolean
  }
  onShowMore: () => void
}) {
  return (
    <section id="attraction-activities" className="scroll-mt-14 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">Activities</h3>
        {fetching ? <span className="text-xs text-muted-foreground">Refreshing...</span> : null}
      </div>
      {loading ? (
        <ProductSkeleton />
      ) : products.length === 0 ? (
        <div className="rounded-md border bg-muted/30 p-4 text-sm text-muted-foreground">
          No bookable products for this attraction yet.
        </div>
      ) : (
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {products.map(product => (
            <ProductCard key={product.id} item={product} />
          ))}
        </div>
      )}
      {pagination?.hasNextPage ? (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            disabled={fetching}
            onClick={onShowMore}
            className="inline-flex h-10 items-center justify-center rounded-full border px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {fetching ? 'Loading...' : 'Show more'}
          </button>
        </div>
      ) : null}
    </section>
  )
}

function ReviewsPanel({ item }: { item: ExploreAttraction }) {
  const sources = item.reviewSources?.length
    ? item.reviewSources
    : item.reviewCount
      ? [{ provider: 'VIATOR', rating: item.rating, reviewCount: item.reviewCount }]
      : []

  if (sources.length === 0) {
    return (
      <section id="attraction-reviews" className="scroll-mt-14 space-y-3">
        <h3 className="text-lg font-semibold">Reviews</h3>
        <div className="rounded-md border bg-muted/30 p-4 text-sm text-muted-foreground">
          No review summary is available yet.
        </div>
      </section>
    )
  }

  return (
    <section id="attraction-reviews" className="scroll-mt-14 space-y-3">
      <h3 className="text-lg font-semibold">Reviews</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sources.map(source => (
          <ReviewSourceCard key={source.provider} source={source} />
        ))}
      </div>
    </section>
  )
}

function ReviewSourceCard({
  source,
}: {
  source: NonNullable<ExploreAttraction['reviewSources']>[number]
}) {
  const label = formatReviewProvider(source.provider)
  const content = (
    <div className="rounded-md border bg-card p-4 transition-colors hover:border-foreground/40">
      <div className="flex items-center justify-between gap-2">
        <p className={`text-base font-semibold ${reviewProviderClass(source.provider)}`}>{label}</p>
        {source.url ? <ExternalLink className="h-4 w-4 text-muted-foreground" /> : null}
      </div>
      <p className="mt-3 text-sm">
        <span className="font-semibold">{source.rating ? `${source.rating.toFixed(1)}/5` : 'New'}</span>
        <span className="text-muted-foreground"> · {formatCompact(source.reviewCount)} reviews</span>
      </p>
    </div>
  )

  return source.url ? (
    <a href={source.url} target="_blank" rel="noreferrer">
      {content}
    </a>
  ) : (
    content
  )
}

function LocationPanel({ item }: { item: ExploreAttraction }) {
  return (
    <section id="attraction-location" className="scroll-mt-14 space-y-5">
      <h3 className="text-lg font-semibold">Location</h3>
      <UsefulDetailsGrid item={item} />
      {item.latitude !== undefined && item.longitude !== undefined ? (
        <div className="rounded-md border bg-muted/20 p-4">
          <p className="text-sm font-medium">Coordinates</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
          </p>
          {item.details?.directionsUrl ? (
            <a href={item.details.directionsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium">
              <Navigation className="h-4 w-4" />
              Directions
            </a>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}

function AttractionMedia({ item, images }: { item: ExploreAttraction; images: ExploreImage[] }) {
  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center bg-muted text-muted-foreground">
        <ImageIcon className="h-7 w-7" />
      </div>
    )
  }

  const image = images[0]!
  return (
    <div className="relative aspect-[4/3] bg-muted">
      <img
        src={image.url}
        alt={image.alt || item.title}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        loading="lazy"
      />
      {images.length > 1 ? (
        <span className="absolute bottom-2 right-2 rounded-md bg-background/90 px-2 py-1 text-xs font-medium">
          {images.length} photos
        </span>
      ) : null}
    </div>
  )
}

function AttractionGallery({ item }: { item: ExploreAttraction }) {
  const images = normalizeImages(item)
  if (images.length === 0) {
    return (
      <div className="flex aspect-[16/7] items-center justify-center rounded-md bg-muted text-muted-foreground">
        <ImageIcon className="h-8 w-8" />
      </div>
    )
  }

  return (
    <div className="grid gap-2 md:grid-cols-[2fr_1fr]">
      <div className="overflow-hidden rounded-md bg-muted">
        <img src={images[0]!.url} alt={images[0]!.alt || item.title} className="aspect-[16/9] h-full w-full object-cover" />
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
        {images.slice(1, 5).map((image, index) => (
          <div key={`${image.url}-${index}`} className="overflow-hidden rounded-md bg-muted">
            <img src={image.url} alt={image.alt || item.title} className="aspect-[16/9] h-full w-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  )
}

function AttractionMeta({ item }: { item: ExploreAttraction }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
      {item.rating || item.reviewCount ? (
        <span className="inline-flex items-center gap-1">
          <Star className="h-3.5 w-3.5 shrink-0 fill-amber-500 text-amber-500" />
          {item.rating ? item.rating.toFixed(1) : 'New'}
          {item.reviewCount ? ` (${item.reviewCount.toLocaleString()} reviews)` : ''}
        </span>
      ) : null}
      {item.lowestPrice ? (
        <span>
          From {item.currencyCode ?? ''} {Math.round(item.lowestPrice)}
        </span>
      ) : null}
      {item.productCount > 0 ? <span>{item.productCount.toLocaleString()} options</span> : null}
    </div>
  )
}

function ProductCard({ item }: { item: ExploreRelatedItem }) {
  const images = normalizeRelatedImages(item)
  const image = images[0]
  const content = (
    <article className="group min-w-0">
      <div className="relative overflow-hidden rounded-lg bg-muted">
        {image ? (
          <img
            src={image.url}
            alt={image.alt || item.title}
            className="aspect-square h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="flex aspect-square items-center justify-center text-muted-foreground">
            <Ticket className="h-7 w-7" />
          </div>
        )}
        {images.length > 1 ? (
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
            {images.slice(0, 5).map((photo, index) => (
              <span
                key={`${photo.url}-${index}`}
                className={`h-1.5 w-1.5 rounded-full ${index === 0 ? 'bg-background' : 'bg-background/60'}`}
              />
            ))}
          </div>
        ) : null}
      </div>
      <div className="mt-3 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className="line-clamp-2 text-sm font-semibold leading-5">{item.title}</h4>
          {item.rating ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium">
              <Star className="h-3.5 w-3.5 fill-foreground text-foreground" />
              {item.rating.toFixed(1)}
            </span>
          ) : null}
        </div>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <Ticket className="h-3.5 w-3.5 shrink-0" />
          Activity
        </p>
        {item.subtitle ? <p className="line-clamp-1 text-sm text-muted-foreground">{item.subtitle}</p> : null}
        {item.priceFrom ? (
          <p className="text-sm font-semibold">
            {item.currencyCode ?? ''} {Math.round(item.priceFrom)}
          </p>
        ) : null}
      </div>
    </article>
  )

  return item.actionUrl ? (
    <a href={item.actionUrl} target="_blank" rel="noreferrer" className="block">
      {content}
    </a>
  ) : (
    content
  )
}

function normalizeImages(item: ExploreAttraction): ExploreImage[] {
  if (item.images?.length) {
    return item.images.filter(image => Boolean(image.url)).slice(0, 5)
  }
  return item.image?.url ? [item.image] : []
}

function normalizeRelatedImages(item: ExploreRelatedItem): ExploreImage[] {
  if (item.images?.length) {
    return item.images.filter(image => Boolean(image.url)).slice(0, 5)
  }
  return item.image?.url ? [item.image] : []
}

function ExploreSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-lg border bg-card">
          <div className="aspect-[4/3] animate-pulse bg-muted" />
          <div className="space-y-3 p-3">
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
            <div className="h-5 w-full animate-pulse rounded bg-muted" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <div className="aspect-[16/7] animate-pulse rounded-md bg-muted" />
      <ProductSkeleton />
    </div>
  )
}

function ProductSkeleton() {
  return (
    <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="space-y-3">
          <div className="aspect-square animate-pulse rounded-lg bg-muted" />
          <div className="space-y-2">
            <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  )
}

function StateMessage({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border bg-card p-8 text-center">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-muted-foreground mt-1 text-sm">{body}</p>
    </div>
  )
}

function formatScopeLabel(city?: string, country?: string) {
  if (city && country) return `${city}, ${country}`
  if (country) return country
  return 'popular destinations'
}

function parsePositivePage(value: string | null) {
  if (!value) return 1
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
}

function formatKind(kind: string) {
  return kind.replace(/_/g, ' ')
}

function formatHost(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function formatCompact(value: number) {
  return Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

function formatReviewProvider(provider: string) {
  const normalized = provider.toUpperCase()
  if (normalized === 'TRIPADVISOR') return 'Tripadvisor'
  if (normalized === 'VIATOR') return 'Viator'
  return provider.charAt(0).toUpperCase() + provider.slice(1).toLowerCase()
}

function reviewProviderClass(provider: string) {
  const normalized = provider.toUpperCase()
  if (normalized === 'TRIPADVISOR') return 'text-emerald-600'
  if (normalized === 'VIATOR') return 'text-cyan-600'
  if (normalized === 'GOOGLE') return 'text-blue-600'
  return 'text-foreground'
}
