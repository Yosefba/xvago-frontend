import { Skeleton } from '@/components/ui/skeleton'

export function MapPreviewSkeleton() {
  return (
    <div className="bg-card text-card-foreground flex h-full flex-col rounded-[60px] border p-8">
      <Skeleton className="mb-2 h-6 w-32" />
      <div className="flex flex-1 flex-col gap-4 pt-2 md:flex-row">
        <div className="flex w-full flex-col gap-3 md:max-w-xs">
          <Skeleton className="h-4 w-48" />
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </div>
        </div>
        <Skeleton className="h-[240px] w-full rounded-4xl md:h-[320px]" />
      </div>
    </div>
  )
}
