import Image from 'next/image'
import { Star, Ticket } from 'lucide-react'
import type { ExploreRelatedItem } from '@/lib/api/explore'
import { normalizeRelatedImages } from '../_lib/exploreFormatting'

export function ProductCard({ item }: { item: ExploreRelatedItem }) {
  const images = normalizeRelatedImages(item)
  const image = images[0]
  const content = (
    <article className="group min-w-0">
      <div className="bg-muted relative aspect-square overflow-hidden rounded-lg md:aspect-[4/5]">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt || item.title}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            quality={60}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            loading="lazy"
          />
        ) : (
          <div className="text-muted-foreground flex h-full items-center justify-center">
            <Ticket className="h-7 w-7" aria-hidden="true" />
          </div>
        )}
        {images.length > 1 ? (
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1">
            {images.slice(0, 5).map((photo, index) => (
              <span
                key={`${photo.url}-${index}`}
                className={`h-1.5 w-1.5 rounded-full ${
                  index === 0 ? 'bg-background' : 'bg-background/60'
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>
      <div className="mt-3 space-y-1">
        <div className="flex min-w-0 items-start justify-between gap-2">
          <h4 className="line-clamp-2 min-w-0 text-sm leading-5 font-semibold text-pretty">
            {item.title}
          </h4>
          {item.rating ? (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium">
              <Star className="fill-foreground text-foreground h-3.5 w-3.5" aria-hidden="true" />
              {item.rating.toFixed(1)}
            </span>
          ) : null}
        </div>
        <p className="text-muted-foreground flex items-center gap-1 text-sm">
          <Ticket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Activity
        </p>
        {item.subtitle ? (
          <p className="text-muted-foreground line-clamp-1 text-sm">{item.subtitle}</p>
        ) : null}
        {item.priceFrom ? (
          <p className="text-sm font-semibold">
            {item.currencyCode ?? ''} {Math.round(item.priceFrom)}
          </p>
        ) : null}
      </div>
    </article>
  )

  return item.actionUrl ? (
    <a
      href={item.actionUrl}
      target="_blank"
      rel="noreferrer"
      className="focus-visible:ring-ring block rounded-lg focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
    >
      {content}
    </a>
  ) : (
    content
  )
}
