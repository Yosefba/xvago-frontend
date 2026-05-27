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
      className="group focus-visible:ring-ring block h-full rounded-xl text-left transition-transform duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.99] motion-reduce:transition-none"
    >
      <article
        className={`flex h-full min-w-0 flex-col rounded-xl transition-[transform,box-shadow] duration-200 ${
          selected ? 'shadow-sm ring-1 ring-foreground/20' : 'hover:translate-y-[-1px]'
        }`}
      >
        <AttractionMedia item={item} images={images} />
        <div className="mt-3 flex flex-1 flex-col space-y-1.5 px-1 pb-1">
          <h2 className="line-clamp-2 min-w-0 text-sm leading-5 font-semibold text-pretty sm:text-base">
            {item.title}
          </h2>
          {item.locationLabel ? (
            <p className="text-muted-foreground flex min-w-0 items-center gap-1 text-sm">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="line-clamp-1">{item.locationLabel}</span>
            </p>
          ) : null}
          <span className="text-muted-foreground truncate text-xs font-medium uppercase tracking-normal">
            {formatKind(item.kind)}
          </span>
          <AttractionMeta item={item} />
          {item.subtitle ? (
            <p className="text-muted-foreground mt-auto line-clamp-1 text-sm">{item.subtitle}</p>
          ) : null}
        </div>
      </article>
    </button>
  )
}
