import { MapPin } from 'lucide-react'
import type { ExploreAttraction } from '@/lib/api/explore'
import { formatKind, normalizeImages } from '../_lib/exploreFormatting'
import { AttractionMedia } from './AttractionMedia'
import { AttractionMeta } from './AttractionMeta'

export function AttractionCard({
  item,
  selected = false,
  onOpen,
}: {
  item: ExploreAttraction
  selected?: boolean
  onOpen: () => void
}) {
  const images = normalizeImages(item)

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-pressed={selected}
      className="group focus-visible:ring-ring block h-full rounded-lg text-left transition-transform duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.99] motion-reduce:transition-none"
    >
      <article
        className={`bg-card flex h-full min-w-0 flex-col overflow-hidden rounded-lg border transition-[border-color,box-shadow] duration-200 ${
          selected ? 'border-foreground shadow-sm' : 'hover:border-foreground/50'
        }`}
      >
        <AttractionMedia item={item} images={images} />
        <div className="flex flex-1 flex-col gap-2 p-3">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <span className="text-muted-foreground truncate text-xs font-medium tracking-normal uppercase">
              {formatKind(item.kind)}
            </span>
          </div>
          <h2 className="line-clamp-2 text-base font-semibold text-pretty">{item.title}</h2>
          {item.locationLabel ? (
            <p className="text-muted-foreground flex min-w-0 items-center gap-1 text-sm">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="line-clamp-1">{item.locationLabel}</span>
            </p>
          ) : null}
          <AttractionMeta item={item} />
          {item.subtitle ? (
            <p className="text-muted-foreground line-clamp-2 text-sm">{item.subtitle}</p>
          ) : null}
          <div className="mt-auto pt-1">
            <span className="text-sm font-medium">Open Options</span>
          </div>
        </div>
      </article>
    </button>
  )
}
