import { Star } from 'lucide-react'
import type { ExploreAttraction } from '@/lib/api/explore'

export function AttractionMeta({ item }: { item: ExploreAttraction }) {
  return (
    <div className="text-muted-foreground flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      {item.rating || item.reviewCount ? (
        <span className="inline-flex min-w-0 items-center gap-1">
          <Star className="h-3.5 w-3.5 shrink-0 fill-amber-500 text-amber-500" aria-hidden="true" />
          <span className="truncate">
            {item.rating ? item.rating.toFixed(1) : 'New'}
            {item.reviewCount ? ` (${item.reviewCount.toLocaleString()} reviews)` : ''}
          </span>
        </span>
      ) : null}
      {item.lowestPrice ? (
        <span>
          From {item.currencyCode ?? ''} {Math.round(item.lowestPrice)}
        </span>
      ) : null}
    </div>
  )
}
