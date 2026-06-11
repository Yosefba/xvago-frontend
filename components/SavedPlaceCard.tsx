'use client'

import { Bookmark, FolderPlus, MapPin, MoreHorizontal, Sparkles, Star, Trash2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useLiteApiSso } from '@/hooks/useLiteApiSso'
import { Link } from '@/i18n/routing'
import { formatCurrency } from '@/lib/currency/display'
import type { SavedItem } from '@/lib/api/saved'
import { buildSavedAttractionHref, buildSavedStayExternalUrl } from '@/lib/saved/items'
import { getExternalStaysRedirectPath } from '@/lib/search/external-stays-url'

export function SavedPlaceCard({
  item,
  onAddToCollection,
  onRemove,
  removeLabel,
}: {
  item: SavedItem
  onAddToCollection?: (item: SavedItem) => void
  onRemove: (item: SavedItem) => void
  removeLabel?: string
}) {
  const locale = useLocale()
  const t = useTranslations('saved')
  const { loading: staysSsoLoading, startLiteApiSso } = useLiteApiSso()
  const attractionHref = item.kind === 'attraction' ? buildSavedAttractionHref(item) : null
  const staysUrl = item.kind === 'stay' ? buildSavedStayExternalUrl(item, locale) : null
  const rating = item.snapshot.kind === 'stay' ? item.snapshot.reviewRating : item.snapshot.rating
  const reviewCount = item.snapshot.reviewCount
  const location =
    item.snapshot.kind === 'stay'
      ? (item.snapshot.locationLabel ?? item.snapshot.address)
      : item.snapshot.locationLabel
  const rate =
    item.snapshot.kind === 'stay'
      ? item.snapshot.lastSeenRate
      : item.snapshot.lowestPrice && item.snapshot.currencyCode
        ? { amount: item.snapshot.lowestPrice, currency: item.snapshot.currencyCode }
        : null
  const ratingLabel =
    typeof rating === 'number'
      ? t('ratingLabel', {
          rating: rating.toFixed(1),
          count: typeof reviewCount === 'number' ? reviewCount : 0,
        })
      : null

  const openStay = () => {
    if (!staysUrl || staysSsoLoading) return
    void startLiteApiSso(getExternalStaysRedirectPath(staysUrl), {
      fallbackUrl: staysUrl,
      fallbackMode: 'newTab',
    })
  }

  return (
    <article className="border-border bg-card group relative min-w-0 overflow-hidden rounded-md border transition-shadow duration-200 hover:shadow-md">
      {attractionHref ? (
        <Link
          href={attractionHref}
          className="focus-visible:ring-ring absolute inset-0 z-10 cursor-pointer rounded-md focus-visible:ring-2 focus-visible:outline-none"
          aria-label={item.snapshot.title}
        />
      ) : staysUrl ? (
        <button
          type="button"
          onClick={openStay}
          disabled={staysSsoLoading}
          className="focus-visible:ring-ring absolute inset-0 z-10 cursor-pointer rounded-md focus-visible:ring-2 focus-visible:outline-none disabled:cursor-wait"
          aria-label={item.snapshot.title}
        />
      ) : null}
      <div className="bg-muted relative aspect-[4/3] overflow-hidden">
        {item.snapshot.imageUrl ? (
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105"
            style={{ backgroundImage: `url("${item.snapshot.imageUrl}")` }}
            role="img"
            aria-label={item.snapshot.title}
          />
        ) : (
          <div className="text-muted-foreground flex h-full items-center justify-center">
            {item.kind === 'stay' ? (
              <Bookmark className="size-7" aria-hidden="true" />
            ) : (
              <Sparkles className="size-7" aria-hidden="true" />
            )}
          </div>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute end-2 top-2 z-20 size-8 rounded-full shadow-sm"
              aria-label={t('placeActions')}
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {onAddToCollection ? (
              <DropdownMenuItem onClick={() => onAddToCollection(item)}>
                <FolderPlus className="size-4" />
                {t('addToCollection')}
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem variant="destructive" onClick={() => onRemove(item)}>
              <Trash2 className="size-4" />
              {removeLabel ?? t('unsave')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="pointer-events-none p-3">
        <p className="text-foreground truncate text-sm font-semibold">{item.snapshot.title}</p>
        {location ? (
          <p className="text-muted-foreground mt-1 flex min-w-0 items-center gap-1 text-xs">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{location}</span>
          </p>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          {typeof rating === 'number' ? (
            <span
              className="inline-flex items-center gap-1 font-medium"
              aria-label={ratingLabel ?? undefined}
            >
              <Star className="size-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
              {rating.toFixed(1)}
              {typeof reviewCount === 'number' ? ` (${reviewCount})` : ''}
            </span>
          ) : null}
          {rate ? (
            <span className="font-semibold tabular-nums">
              {t('lastSeenRate', {
                rate: formatCurrency(rate.amount, rate.currency, locale, {
                  maximumFractionDigits: 0,
                }),
              })}
            </span>
          ) : null}
        </div>
      </div>
    </article>
  )
}
