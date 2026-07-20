'use client'

import React from 'react'
import { ArrowRight, Bookmark, Compass, Loader2, MapPin, Sparkles, Star } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useSavedItems } from '@/contexts/SavedItemsContext'
import { applyExploreScope } from '@/hooks/useExploreScope'
import { destinationToScope } from '@/lib/explore/scope'
import {
  buildAttractionCanonicalKey,
  buildOptimisticSavedAttractionSnapshot,
} from '@/lib/saved/items'
import { cn } from '@/lib/utils'
import type {
  ThingsToDoArtifactAttraction,
  ThingsToDoTravelArtifact,
  TravelArtifactMessageContent,
} from '@/types/searchResultDto'

interface TravelThingsToDoArtifactProps {
  content: TravelArtifactMessageContent<ThingsToDoTravelArtifact>
}

const MAX_VISIBLE_ATTRACTIONS = 6

function formatKind(value: string): string {
  return value
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\w/, character => character.toUpperCase())
}

function formatReviewCount(value: number): string {
  return new Intl.NumberFormat(undefined, {
    notation: value >= 10000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(value)
}

function formatMoney(amount: number | undefined, currency: string | undefined): string | null {
  if (!Number.isFinite(amount)) return null

  if (!currency) {
    return `${Math.round(amount ?? 0)}`
  }

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount ?? 0)
  } catch {
    return `${Math.round(amount ?? 0)} ${currency}`
  }
}

function safeExploreHref(href: string | undefined): string {
  if (!href || !href.startsWith('/')) {
    return '/explore'
  }

  return href.split('?')[0] || '/explore'
}

function AttractionImage({ item }: { item: ThingsToDoArtifactAttraction }) {
  const imageUrl = item.image?.url

  if (imageUrl) {
    return (
      <div
        className="bg-muted h-16 w-16 shrink-0 rounded-md bg-cover bg-center sm:h-20 sm:w-20"
        style={{ backgroundImage: `url("${imageUrl}")` }}
        aria-label={item.image?.alt ?? item.title}
      />
    )
  }

  return (
    <div className="bg-muted text-muted-foreground flex h-16 w-16 shrink-0 items-center justify-center rounded-md sm:h-20 sm:w-20">
      <Compass className="h-5 w-5" aria-hidden="true" />
    </div>
  )
}

function AttractionMeta({ item }: { item: ThingsToDoArtifactAttraction }) {
  const price = formatMoney(item.lowestPrice, item.currencyCode)

  if (!item.rating && !item.reviewCount && !price && !item.productCount) {
    return null
  }

  return (
    <div className="text-muted-foreground flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      {item.rating || item.reviewCount ? (
        <span className="inline-flex min-w-0 items-center gap-1">
          <Star className="h-3.5 w-3.5 shrink-0 fill-amber-500 text-amber-500" aria-hidden="true" />
          <span className="truncate">
            {item.rating ? item.rating.toFixed(1) : 'New'}
            {item.reviewCount ? ` (${formatReviewCount(item.reviewCount)} reviews)` : ''}
          </span>
        </span>
      ) : null}
      {price ? <span className="shrink-0">From {price}</span> : null}
      {item.productCount ? (
        <span className="shrink-0">
          {item.productCount} {item.productCount === 1 ? 'experience' : 'experiences'}
        </span>
      ) : null}
    </div>
  )
}

function AttractionCard({
  item,
  saved,
  savePending,
  onToggleSave,
  t,
}: {
  item: ThingsToDoArtifactAttraction
  saved: boolean
  savePending: boolean
  onToggleSave: (item: ThingsToDoArtifactAttraction) => void
  t: (key: string, values?: Record<string, string | number>) => string
}) {
  return (
    <article className="border-border/70 bg-background/70 flex min-w-0 gap-3 rounded-md border p-2.5">
      <AttractionImage item={item} />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-start gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <h3 className="text-foreground line-clamp-2 min-w-0 text-sm leading-5 font-semibold">
                {item.title}
              </h3>
              <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-[11px] leading-none font-medium">
                {formatKind(item.kind)}
              </span>
            </div>
          </div>
          <Button
            type="button"
            size="icon"
            variant={saved ? 'default' : 'outline'}
            className="h-8 w-8 shrink-0 rounded-full"
            onClick={() => onToggleSave(item)}
            disabled={savePending}
            aria-label={
              saved ? t('saved.remove', { name: item.title }) : t('saved.add', { name: item.title })
            }
            aria-pressed={saved}
          >
            {savePending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Bookmark className={cn('size-4', saved && 'fill-current')} />
            )}
          </Button>
        </div>
        {item.locationLabel ? (
          <p className="text-muted-foreground mt-1 flex min-w-0 items-center gap-1 text-xs">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.locationLabel}</span>
          </p>
        ) : null}
        <AttractionMeta item={item} />
        {item.subtitle ? (
          <p className="text-muted-foreground mt-1 line-clamp-2 text-xs leading-5">
            {item.subtitle}
          </p>
        ) : null}
      </div>
    </article>
  )
}

export function TravelThingsToDoArtifact({ content }: TravelThingsToDoArtifactProps) {
  const t = useTranslations('chat.travelArtifact')
  const router = useRouter()
  const savedItems = useSavedItems()
  const artifact = content.artifact
  const attractions = artifact.results.attractions.slice(0, MAX_VISIBLE_ATTRACTIONS)
  const hiddenCount = Math.max(0, artifact.results.total - attractions.length)
  const destination = artifact.criteria.destination.name
  const summary = content.summary ?? artifact.summary
  const attractionKeys = attractions.map(item => buildAttractionCanonicalKey(item.placeId))

  React.useEffect(() => {
    void savedItems.hydrateKeys(attractionKeys)
  }, [attractionKeys, savedItems])

  const isSaved = React.useCallback(
    (item: ThingsToDoArtifactAttraction) =>
      Boolean(savedItems.findSavedItem(buildAttractionCanonicalKey(item.placeId))),
    [savedItems]
  )

  const isSavePending = React.useCallback(
    (item: ThingsToDoArtifactAttraction) =>
      savedItems.isPending(buildAttractionCanonicalKey(item.placeId)),
    [savedItems]
  )

  const toggleSaved = React.useCallback(
    async (item: ThingsToDoArtifactAttraction) => {
      await savedItems.toggleSaved({
        source: {
          kind: 'chat_artifact',
          artifactId: artifact.id,
        },
        item: {
          kind: 'attraction',
          placeId: item.placeId,
          attractionId: item.id,
        },
        optimisticSnapshot: buildOptimisticSavedAttractionSnapshot(item),
      })
    },
    [artifact.id, savedItems]
  )

  return (
    <section className="border-border bg-background/80 my-1 w-full max-w-xl rounded-lg border p-4 shadow-xs">
      <div className="flex min-w-0 items-start gap-3">
        <div className="bg-muted text-muted-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-md">
          <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-foreground text-sm font-semibold">{artifact.title}</p>
          <p className="text-muted-foreground mt-1 line-clamp-2 text-sm leading-5">{summary}</p>
          <p className="text-muted-foreground mt-1 flex min-w-0 items-center gap-1 text-xs">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{destination}</span>
          </p>
        </div>
      </div>

      {attractions.length > 0 ? (
        <div className="mt-3 grid gap-2">
          {attractions.map(item => (
            <AttractionCard
              key={item.placeId || item.id}
              item={item}
              saved={isSaved(item)}
              savePending={isSavePending(item)}
              onToggleSave={toggleSaved}
              t={t}
            />
          ))}
        </div>
      ) : (
        <div className="border-border/70 bg-muted/30 text-muted-foreground mt-3 rounded-md border px-3 py-2 text-sm">
          No attraction cards are available for this destination yet.
        </div>
      )}

      <div
        className={cn(
          'mt-3 flex min-w-0 flex-wrap items-center gap-2',
          hiddenCount > 0 ? 'justify-between' : 'justify-end'
        )}
      >
        {hiddenCount > 0 ? (
          <p className="text-muted-foreground min-w-0 text-xs">
            +{hiddenCount} more {hiddenCount === 1 ? 'place' : 'places'}
          </p>
        ) : null}
        <Button
          type="button"
          variant="outline"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 px-3 text-sm font-medium"
          onClick={() => {
            const scope = destinationToScope(artifact.criteria.destination)
            if (scope) {
              applyExploreScope(scope)
            }
            router.push(safeExploreHref(artifact.actions?.openExplore?.href))
          }}
        >
          Explore more
          <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        </Button>
      </div>
    </section>
  )
}
