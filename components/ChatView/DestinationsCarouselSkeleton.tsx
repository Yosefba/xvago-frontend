'use client'

import { Skeleton } from '@/components/ui/skeleton'

interface DestinationsCarouselSkeletonProps {
  count?: number
}

export function DestinationsCarouselSkeleton({ count = 5 }: DestinationsCarouselSkeletonProps) {
  return (
    <div className="space-y-2 sm:space-y-3">
      {/* Title skeleton to match the carousel header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1 px-1">
          <Skeleton className="h-5 w-48" />
        </div>
        {/* Desktop nav buttons skeleton */}
        <div className="hidden items-center gap-1 md:flex">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>

      {/* Carousel skeleton matching actual carousel dimensions */}
      <div className="-mx-4 overflow-hidden px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-3 pe-4 sm:pe-0">
          {Array.from({ length: count }).map((_, index) => (
            <div
              key={index}
              className="relative aspect-[4/5] min-w-0 shrink-0 basis-[72%] overflow-hidden rounded-2xl sm:basis-[48%] md:basis-[38%] lg:basis-[30%] xl:basis-[24%]"
            >
              <Skeleton className="h-full w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
