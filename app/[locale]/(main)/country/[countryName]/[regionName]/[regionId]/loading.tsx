import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

/**
 * Loading skeleton for region search page
 * Shown during server-side data fetching and navigation
 */
export default function RegionSearchLoading({ resultsHeader }: { resultsHeader?: ReactNode }) {
  return (
    <div className="bg-background relative w-full md:grid md:grid-cols-[auto_1fr]">
      {/* Desktop Filter Sidebar Skeleton */}
      <aside className="hidden h-[calc(100vh-var(--header-height))] w-[280px] min-w-[280px] border-r p-6 md:block">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-5 rounded-full" />
            <Skeleton className="h-6 w-24" />
          </div>
          <Skeleton className="h-8 w-16" />
        </div>

        <div className="space-y-6">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index}>
              <Skeleton className="mb-3 h-6 w-2/5" />
              <Skeleton className="mb-2 h-5" />
              <Skeleton className="mb-2 h-5" />
              <Skeleton className="h-5" />
            </div>
          ))}
        </div>
      </aside>

      <div className="flex-1 overflow-y-auto">
        {resultsHeader}

        <div className="p-4">
          {/* Mobile filter bar skeleton */}
          <div className="mb-4 flex items-center gap-2 md:hidden">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 flex-1" />
          </div>

          {/* Hotel cards skeleton */}
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="bg-card border-border flex gap-4 rounded-lg border p-4 shadow-sm">
                {/* Hotel image skeleton */}
                <Skeleton className="h-32 w-48 shrink-0 rounded-md" />

                {/* Hotel details skeleton */}
                <div className="flex flex-1 flex-col gap-2">
                  {/* Hotel name */}
                  <Skeleton className="h-6 w-3/4" />

                  {/* Location */}
                  <Skeleton className="h-4 w-1/2" />

                  {/* Rating */}
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-5 w-12" />
                    <Skeleton className="h-4 w-24" />
                  </div>

                  {/* Amenities */}
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-6 w-14" />
                  </div>
                </div>

                {/* Price skeleton */}
                <div className="flex flex-col items-end justify-between">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-10 w-28" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
