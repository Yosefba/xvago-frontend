'use client'

import { Skeleton } from '@/components/ui/skeleton'

interface DestinationsCarouselSkeletonProps {
  count?: number
}

export function DestinationsCarouselSkeleton({
  count = 5,
}: DestinationsCarouselSkeletonProps) {
  return (
    <div className="-mx-4 flex gap-3 overflow-hidden px-4 sm:mx-0 sm:px-0">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="relative h-[112px] w-[172px] shrink-0 overflow-hidden rounded-2xl sm:h-[160px] sm:w-[240px]"
        >
          <Skeleton className="h-full w-full" />
        </div>
      ))}
    </div>
  )
}
