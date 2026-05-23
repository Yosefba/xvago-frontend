import type { ExploreRelatedItem } from '@/lib/api/explore'
import { ProductSkeleton } from './ExploreStates'
import { ProductCard } from './ProductCard'

interface ProductPagination {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export function ActivitiesPanel({
  loading,
  fetching,
  products,
  pagination,
  onShowMore,
}: {
  loading: boolean
  fetching: boolean
  products: ExploreRelatedItem[]
  pagination?: ProductPagination
  onShowMore: () => void
}) {
  return (
    <section id="attraction-activities" className="scroll-mt-14 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">Activities</h3>
        {fetching ? (
          <span className="text-muted-foreground text-xs" aria-live="polite">
            Refreshing…
          </span>
        ) : null}
      </div>
      {loading ? (
        <ProductSkeleton />
      ) : products.length === 0 ? (
        <div className="bg-muted/30 text-muted-foreground rounded-md border p-4 text-sm">
          No bookable products for this attraction yet.
        </div>
      ) : (
        <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8">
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
            className="focus-visible:ring-ring inline-flex h-11 touch-manipulation items-center justify-center rounded-full border px-5 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            {fetching ? 'Loading…' : 'Show More'}
          </button>
        </div>
      ) : null}
    </section>
  )
}
