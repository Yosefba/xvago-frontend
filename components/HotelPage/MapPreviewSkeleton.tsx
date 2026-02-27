import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface MapPreviewSkeletonProps {
  variant?: 'embedded' | 'panoramic'
}

export function MapPreviewSkeleton({ variant = 'panoramic' }: MapPreviewSkeletonProps) {
  return (
    <div className="text-card-foreground flex h-full flex-col">
      <Skeleton className="mb-3 h-6 w-32" />
      <Skeleton
        className={cn(
          'w-full rounded-3xl',
          variant === 'panoramic' ? 'h-[260px] md:h-[360px] xl:h-[420px]' : 'h-[240px] md:h-[320px]'
        )}
      />
    </div>
  )
}
