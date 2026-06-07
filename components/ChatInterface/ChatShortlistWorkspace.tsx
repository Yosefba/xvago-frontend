'use client'

import React from 'react'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import {
  Bookmark,
  Check,
  GitCompareArrows,
  Loader2,
  MapPin,
  Star,
  Trash2,
} from 'lucide-react'
import { useChatShortlist } from '@/contexts/ChatShortlistContext'
import { useIsMobile } from '@/hooks/use-mobile'
import { formatCurrency } from '@/lib/currency/display'
import { cn } from '@/lib/utils'
import { MAX_COMPARE_ITEMS, updateCompareSelection } from '@/lib/chat/shortlist'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

export function ChatShortlistWorkspace() {
  const t = useTranslations('chat.shortlist')
  const locale = useLocale()
  const isMobile = useIsMobile()
  const { enabled, items, loading, open, setOpen, isPending, toggle } = useChatShortlist()
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])

  React.useEffect(() => {
    const availableIds = new Set(items.map(item => item.id))
    setSelectedIds(current => current.filter(id => availableIds.has(id)))
  }, [items])

  if (!enabled) return null

  const selectedItems = selectedIds
    .map(id => items.find(item => item.id === id))
    .filter((item): item is (typeof items)[number] => Boolean(item))

  const content = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-border flex items-center justify-between gap-3 border-b px-4 py-3">
        <div className="text-muted-foreground text-sm">
          {selectedIds.length > 0
            ? t('selectedCount', { count: selectedIds.length })
            : t('selectToCompare')}
        </div>
        {selectedIds.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
            {t('clear')}
          </Button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="text-muted-foreground flex min-h-40 items-center justify-center gap-2">
            <Loader2 className="size-4 animate-spin" />
            <span className="text-sm">{t('loading')}</span>
          </div>
        ) : items.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center text-center">
            <Bookmark className="text-muted-foreground mb-3 size-7" />
            <p className="text-foreground text-sm font-semibold">{t('emptyTitle')}</p>
            <p className="text-muted-foreground mt-1 max-w-xs text-sm">{t('emptyDescription')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map(item => {
              const selected = selectedIds.includes(item.id)
              const selectionDisabled =
                !selected && selectedIds.length >= MAX_COMPARE_ITEMS
              const pending = isPending(item.supplierCode, item.supplierHotelId)
              return (
                <div
                  key={item.id}
                  className={cn(
                    'border-border grid grid-cols-[88px_minmax(0,1fr)_auto] gap-3 rounded-lg border p-2',
                    selected && 'border-primary ring-primary/25 ring-2'
                  )}
                >
                  <div className="bg-muted relative h-20 overflow-hidden rounded-md">
                    {item.snapshot.imageUrl ? (
                      <Image
                        src={item.snapshot.imageUrl.replace('{size}', '320x200')}
                        alt={item.snapshot.name}
                        fill
                        sizes="88px"
                        unoptimized
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="min-w-0 text-start disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={selectionDisabled}
                    onClick={() =>
                      setSelectedIds(current => updateCompareSelection(current, item.id))
                    }
                    aria-pressed={selected}
                  >
                    <p className="text-foreground truncate text-sm font-semibold">
                      {item.snapshot.name}
                    </p>
                    {item.snapshot.address || item.snapshot.city ? (
                      <p className="text-muted-foreground mt-1 flex min-w-0 items-center gap-1 text-xs">
                        <MapPin className="size-3 shrink-0" />
                        <span className="truncate">
                          {item.snapshot.address ?? item.snapshot.city}
                        </span>
                      </p>
                    ) : null}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      {typeof item.snapshot.reviewRating === 'number' ? (
                        <span className="flex items-center gap-1 font-medium">
                          <Star className="size-3 fill-current text-amber-500" />
                          {item.snapshot.reviewRating.toFixed(1)}
                        </span>
                      ) : null}
                      {item.snapshot.lastSeenRate ? (
                        <span className="text-foreground font-semibold">
                          {formatCurrency(
                            item.snapshot.lastSeenRate.amount,
                            item.snapshot.lastSeenRate.currency,
                            locale,
                            { maximumFractionDigits: 0 }
                          )}
                        </span>
                      ) : null}
                    </div>
                  </button>
                  <div className="flex flex-col items-end justify-between">
                    <span
                      className={cn(
                        'border-border flex size-7 items-center justify-center rounded-md border',
                        selected && 'bg-primary text-primary-foreground border-primary'
                      )}
                      aria-hidden
                    >
                      {selected ? <Check className="size-4" /> : <GitCompareArrows className="size-4" />}
                    </span>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-8"
                      disabled={pending}
                      aria-label={t('remove', { name: item.snapshot.name })}
                      onClick={() =>
                        void toggle({
                          artifactId: item.sourceArtifactId,
                          hotelId: item.hotelId,
                          supplierCode: item.supplierCode,
                          supplierHotelId: item.supplierHotelId,
                          optimisticSnapshot: item.snapshot,
                        })
                      }
                    >
                      {pending ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Trash2 className="size-4" />
                      )}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {selectedItems.length >= 2 ? (
          <div className="mt-6">
            <h3 className="text-foreground mb-3 text-sm font-semibold">{t('comparison')}</h3>
            <div className="border-border overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[560px] table-fixed text-sm">
                <thead>
                  <tr className="border-border border-b">
                    <th className="text-muted-foreground w-28 p-3 text-start font-medium">
                      {t('detail')}
                    </th>
                    {selectedItems.map(item => (
                      <th key={item.id} className="text-foreground p-3 text-start font-semibold">
                        <span className="line-clamp-2">{item.snapshot.name}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="[&_tr:not(:last-child)]:border-border [&_tr:not(:last-child)]:border-b">
                  <ComparisonRow
                    label={t('location')}
                    values={selectedItems.map(
                      item => item.snapshot.address ?? item.snapshot.city ?? t('unknown')
                    )}
                  />
                  <ComparisonRow
                    label={t('rating')}
                    values={selectedItems.map(item =>
                      typeof item.snapshot.reviewRating === 'number'
                        ? item.snapshot.reviewRating.toFixed(1)
                        : t('unknown')
                    )}
                  />
                  <ComparisonRow
                    label={t('stayFeatures')}
                    values={selectedItems.map(item => item.snapshot.boardName ?? t('unknown'))}
                  />
                  <ComparisonRow
                    label={t('cancellation')}
                    values={selectedItems.map(item =>
                      item.snapshot.freeCancellation ? t('freeCancellation') : t('checkTerms')
                    )}
                  />
                  <ComparisonRow
                    label={t('lastSeenRate')}
                    values={selectedItems.map(item =>
                      item.snapshot.lastSeenRate
                        ? formatCurrency(
                            item.snapshot.lastSeenRate.amount,
                            item.snapshot.lastSeenRate.currency,
                            locale,
                            { maximumFractionDigits: 0 }
                          )
                        : t('unknown')
                    )}
                  />
                </tbody>
              </table>
            </div>
            <p className="text-muted-foreground mt-2 text-xs">{t('rateDisclaimer')}</p>
          </div>
        ) : null}
      </div>
    </div>
  )

  return (
    <>
      <div className="border-border flex h-11 items-center justify-end border-b px-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="gap-2"
          onClick={() => setOpen(true)}
        >
          <Bookmark className={cn('size-4', items.length > 0 && 'fill-current')} />
          <span>{t('title')}</span>
          <span className="bg-muted min-w-5 rounded-full px-1.5 text-xs tabular-nums">
            {items.length}
          </span>
        </Button>
      </div>

      {isMobile ? (
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerContent className="h-[88dvh] max-h-[88dvh] rounded-t-2xl!">
            <DrawerHeader className="border-border border-b text-start">
              <DrawerTitle>{t('title')}</DrawerTitle>
              <DrawerDescription>{t('description')}</DrawerDescription>
            </DrawerHeader>
            {content}
          </DrawerContent>
        </Drawer>
      ) : (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent side="right" className="w-[min(720px,90vw)] gap-0 sm:max-w-[720px]">
            <SheetHeader className="border-border border-b">
              <SheetTitle>{t('title')}</SheetTitle>
              <SheetDescription>{t('description')}</SheetDescription>
            </SheetHeader>
            {content}
          </SheetContent>
        </Sheet>
      )}
    </>
  )
}

function ComparisonRow({ label, values }: { label: string; values: string[] }) {
  return (
    <tr>
      <th className="text-muted-foreground p-3 text-start align-top font-medium">{label}</th>
      {values.map((value, index) => (
        <td key={`${label}:${index}`} className="text-foreground p-3 align-top">
          {value}
        </td>
      ))}
    </tr>
  )
}
