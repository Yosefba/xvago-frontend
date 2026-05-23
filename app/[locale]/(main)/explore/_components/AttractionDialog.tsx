'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useExplorePlacePages } from '@/hooks/useExplore'
import type { ExploreAttraction } from '@/lib/api/explore'
import { EXPLORE_PRODUCT_PAGE_SIZE } from '../_lib/exploreConstants'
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
  const placeId = attraction?.placeId ?? fallbackPlaceId
  const detail = useExplorePlacePages(placeId, productPage, {
    ...request,
    pageSize: EXPLORE_PRODUCT_PAGE_SIZE,
  })
  const place = detail.data?.place ?? attraction
  const products = detail.data?.related.products ?? place?.productPreview ?? []
  const productPagination = detail.data?.pagination.products

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] overflow-hidden p-0 sm:max-h-[92vh] sm:max-w-6xl">
        <div className="flex max-h-[calc(100dvh-1rem)] flex-col sm:max-h-[88vh]">
          <DialogHeader className="border-b px-4 py-4 text-left sm:px-5">
            <DialogTitle className="pr-8 text-xl text-pretty">
              {place?.title ?? 'Attraction'}
            </DialogTitle>
            <DialogDescription className="line-clamp-2 pr-4">
              {place?.locationLabel ?? 'Products and travel ideas related to this attraction'}
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
            {!place && detail.isLoading ? (
              <DetailSkeleton />
            ) : !place ? (
              <StateMessage title="Attraction Unavailable" body="Please try another attraction." />
            ) : (
              <div className="space-y-6">
                <AttractionGallery item={place} />
                <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 text-sm">
                  <AttractionMeta item={place} />
                  {detail.isFetching ? (
                    <span className="text-xs" aria-live="polite">
                      Refreshing…
                    </span>
                  ) : null}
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
