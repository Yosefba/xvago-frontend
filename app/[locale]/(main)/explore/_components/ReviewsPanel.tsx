import { ExternalLink } from 'lucide-react'
import type { ExploreAttraction } from '@/lib/api/explore'
import { formatCompact, formatReviewProvider, reviewProviderClass } from '../_lib/exploreFormatting'

export function ReviewsPanel({ item }: { item: ExploreAttraction }) {
  const sources = item.reviewSources?.length
    ? item.reviewSources
    : item.reviewCount
      ? [{ provider: 'VIATOR', rating: item.rating, reviewCount: item.reviewCount }]
      : []

  if (sources.length === 0) {
    return (
      <section id="attraction-reviews" className="scroll-mt-14 space-y-3">
        <h3 className="text-lg font-semibold">Reviews</h3>
        <div className="bg-muted/30 text-muted-foreground rounded-md border p-4 text-sm">
          No review summary is available yet.
        </div>
      </section>
    )
  }

  return (
    <section id="attraction-reviews" className="scroll-mt-14 space-y-3">
      <h3 className="text-lg font-semibold">Reviews</h3>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sources.map(source => (
          <ReviewSourceCard key={source.provider} source={source} />
        ))}
      </div>
    </section>
  )
}

function ReviewSourceCard({
  source,
}: {
  source: NonNullable<ExploreAttraction['reviewSources']>[number]
}) {
  const label = formatReviewProvider(source.provider)
  const content = (
    <div className="bg-card hover:border-foreground/40 rounded-md border p-4 transition-colors">
      <div className="flex min-w-0 items-center justify-between gap-2">
        <p className={`truncate text-base font-semibold ${reviewProviderClass(source.provider)}`}>
          {label}
        </p>
        {source.url ? (
          <ExternalLink className="text-muted-foreground h-4 w-4 shrink-0" aria-hidden="true" />
        ) : null}
      </div>
      <p className="mt-3 text-sm">
        <span className="font-semibold">
          {source.rating ? `${source.rating.toFixed(1)}/5` : 'New'}
        </span>
        <span className="text-muted-foreground">
          {' '}
          · {formatCompact(source.reviewCount)} reviews
        </span>
      </p>
    </div>
  )

  return source.url ? (
    <a
      href={source.url}
      target="_blank"
      rel="noreferrer"
      className="focus-visible:ring-ring block rounded-md focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
    >
      {content}
    </a>
  ) : (
    content
  )
}
