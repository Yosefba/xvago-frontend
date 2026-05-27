'use client'

/* eslint-disable @next/next/no-img-element -- Explore image hosts are provider-driven. */
import { useRef } from 'react'
import { ImageIcon, MapPin, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useIsMobile } from '@/hooks/use-mobile'
import { useExplorePlacePages } from '@/hooks/useExplore'
import type {
  ExploreAttraction,
  ExploreRelatedItem,
  ExploreSectionPagination,
} from '@/lib/api/explore'
import { EXPLORE_PRODUCT_PAGE_SIZE } from '../_lib/exploreConstants'
import { formatKind, normalizeImages } from '../_lib/exploreFormatting'
import { ActivitiesPanel } from './ActivitiesPanel'
import { AttractionOverview, LocationPanel } from './AttractionDetails'
import { AttractionGallery } from './AttractionMedia'
import { AttractionMeta } from './AttractionMeta'
import { AttractionSectionNav } from './AttractionSectionNav'
import { DetailSkeleton, StateMessage } from './ExploreStates'
import { ReviewsPanel } from './ReviewsPanel'

export function AttractionDialog({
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
  request: { scopeType?: 'city' | 'country' | 'global'; city?: string; country?: string }
}) {
  const isMobile = useIsMobile()
  const desktopScrollRootRef = useRef<HTMLDivElement>(null)
  const placeId = attraction?.placeId ?? fallbackPlaceId
  const detail = useExplorePlacePages(placeId, productPage, {
    ...request,
    pageSize: EXPLORE_PRODUCT_PAGE_SIZE,
  })
  const place = detail.data?.place ?? attraction
  const products = detail.data?.related.products ?? place?.productPreview ?? []
  const productPagination = detail.data?.pagination.products
  const title = place?.title ?? 'Attraction'
  const description = place?.locationLabel ?? 'Products and travel ideas related to this attraction'

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="bg-background h-dvh max-h-dvh overflow-hidden rounded-none! border-0 p-0 [-webkit-tap-highlight-color:transparent] data-[vaul-drawer-direction=bottom]:mt-0 data-[vaul-drawer-direction=bottom]:h-dvh data-[vaul-drawer-direction=bottom]:max-h-dvh data-[vaul-drawer-direction=bottom]:rounded-none data-[vaul-drawer-direction=bottom]:border-0 [&>div:first-child]:hidden">
          <MobileAttractionDetail
            detail={detail}
            place={place}
            products={products}
            productPagination={productPagination}
            productPage={productPage}
            onProductPageChange={onProductPageChange}
            title={title}
            description={description}
          />
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-2rem)] overflow-hidden rounded-2xl p-0 sm:max-h-[92vh] sm:max-w-6xl">
        <div className="flex max-h-[calc(100dvh-1.5rem)] flex-col sm:max-h-[92vh]">
          <DesktopAttractionHeader
            detail={detail}
            place={place}
            title={title}
            description={description}
          />
          <AttractionSectionNav scrollRootRef={desktopScrollRootRef} sectionKey={place?.placeId} />
          <ScrollArea
            viewportRef={desktopScrollRootRef}
            className="scroll-area-subtle min-h-0 flex-1"
            viewportClassName="overscroll-contain"
          >
            <div className="px-6 py-5">
              <AttractionDetailContent
                detail={detail}
                place={place}
                products={products}
                productPagination={productPagination}
                productPage={productPage}
                onProductPageChange={onProductPageChange}
              />
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function MobileAttractionDetail({
  detail,
  place,
  products,
  productPagination,
  productPage,
  onProductPageChange,
  title,
  description,
}: {
  detail: ReturnType<typeof useExplorePlacePages>
  place?: ExploreAttraction
  products: ExploreRelatedItem[]
  productPagination?: ExploreSectionPagination
  productPage: number
  onProductPageChange: (page: number) => void
  title: string
  description: string
}) {
  const scrollRootRef = useRef<HTMLDivElement>(null)

  if (!place && detail.isLoading) {
    return (
      <div className="relative flex min-h-0 flex-1 flex-col">
        <DrawerTitle className="sr-only">{title}</DrawerTitle>
        <DrawerDescription className="sr-only">{description}</DrawerDescription>
        <MobileCloseButton />
        <div className="bg-muted h-[46dvh] animate-pulse" />
        <div className="space-y-4 px-4 py-5">
          <DetailSkeleton />
        </div>
      </div>
    )
  }

  if (!place) {
    return (
      <div className="relative flex min-h-0 flex-1 flex-col">
        <DrawerTitle className="sr-only">{title}</DrawerTitle>
        <DrawerDescription className="sr-only">{description}</DrawerDescription>
        <MobileCloseButton />
        <div className="flex min-h-0 flex-1 items-center px-4">
          <StateMessage title="Attraction Unavailable" body="Please try another attraction." />
        </div>
      </div>
    )
  }

  const images = normalizeImages(place)
  const heroImage = images[0]

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ScrollArea
        viewportRef={scrollRootRef}
        className="scroll-area-subtle min-h-0 flex-1"
        viewportClassName="overscroll-contain"
      >
        <div className="relative h-[46dvh] min-h-[320px] bg-black">
          {heroImage ? (
            <img
              src={heroImage.url}
              alt={heroImage.alt || place.title}
              className="h-full w-full object-cover"
              loading="eager"
              decoding="async"
            />
          ) : (
            <div className="bg-muted text-muted-foreground flex h-full items-center justify-center">
              <ImageIcon className="h-9 w-9" aria-hidden="true" />
            </div>
          )}
          <div className="from-background pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t to-transparent" />
          <MobileCloseButton />
        </div>

        <DrawerHeader className="bg-background px-4 pt-4 pb-3 text-left">
          <DrawerTitle className="text-2xl leading-8 font-semibold text-pretty">
            {title}
          </DrawerTitle>
          <DrawerDescription className="sr-only">{description}</DrawerDescription>
          <div className="text-muted-foreground mt-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <AttractionMeta item={place} />
            {place.locationLabel ? (
              <span className="inline-flex min-w-0 items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{place.locationLabel}</span>
              </span>
            ) : null}
            <span className="capitalize">{formatKind(place.kind)}</span>
          </div>
          {detail.isFetching ? (
            <span className="text-muted-foreground mt-2 text-xs" aria-live="polite">
              Refreshing...
            </span>
          ) : null}
        </DrawerHeader>

        <AttractionSectionNav
          scrollRootRef={scrollRootRef}
          sectionKey={place.placeId}
          variant="mobile"
        />
        <div className="space-y-6 px-4 py-5 pb-[max(env(safe-area-inset-bottom),1rem)]">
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
      </ScrollArea>
    </div>
  )
}

function DesktopAttractionHeader({
  detail,
  place,
  title,
  description,
}: {
  detail: ReturnType<typeof useExplorePlacePages>
  place?: ExploreAttraction
  title: string
  description: string
}) {
  return (
    <DialogHeader className="border-b px-6 py-5 text-left">
      <DialogTitle className="max-w-[calc(100%-3rem)] text-2xl leading-8 font-semibold text-pretty">
        {title}
      </DialogTitle>
      <DialogDescription className="sr-only">{description}</DialogDescription>
      <div className="text-muted-foreground flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 pr-12 text-sm">
        {place ? (
          <>
            <AttractionMeta item={place} />
            {place.locationLabel ? (
              <span className="inline-flex min-w-0 items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{place.locationLabel}</span>
              </span>
            ) : null}
            <span className="capitalize">{formatKind(place.kind)}</span>
          </>
        ) : (
          <span className="line-clamp-1">{description}</span>
        )}
        {detail.isFetching ? (
          <span className="text-xs" aria-live="polite">
            Refreshing...
          </span>
        ) : null}
      </div>
    </DialogHeader>
  )
}

function MobileCloseButton() {
  return (
    <DrawerClose asChild>
      <button
        type="button"
        className="absolute top-[max(env(safe-area-inset-top),0.75rem)] right-3 z-10 inline-flex h-10 w-10 touch-manipulation items-center justify-center rounded-full bg-black/55 text-white shadow-sm backdrop-blur transition-colors focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none active:scale-95 active:bg-black/70"
        aria-label="Close attraction details"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </DrawerClose>
  )
}

function AttractionDetailContent({
  detail,
  place,
  products,
  productPagination,
  productPage,
  onProductPageChange,
}: {
  detail: ReturnType<typeof useExplorePlacePages>
  place?: ExploreAttraction
  products: ExploreRelatedItem[]
  productPagination?: ExploreSectionPagination
  productPage: number
  onProductPageChange: (page: number) => void
}) {
  if (!place && detail.isLoading) {
    return <DetailSkeleton />
  }

  if (!place) {
    return <StateMessage title="Attraction Unavailable" body="Please try another attraction." />
  }

  return (
    <div className="space-y-6">
      <AttractionGallery item={place} />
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
  )
}
