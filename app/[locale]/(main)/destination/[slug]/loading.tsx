import { Skeleton } from '@/components/ui/skeleton'

/**
 * Loading skeleton for destination search page
 * Shown during server-side data fetching and navigation
 */
export default function DestinationSearchLoading() {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="relative flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4">
          {/* Filter bar skeleton */}
          <div className="mb-4 flex items-center gap-2">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 flex-1" />
          </div>

          {/* Hotel cards skeleton */}
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="bg-card border-border flex gap-4 rounded-lg border p-4 shadow-sm"
              >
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
