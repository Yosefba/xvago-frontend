'use client'

import React from 'react'
import {
  ChevronRight,
  Clock3,
  Hotel,
  Sparkles,
} from 'lucide-react'
import { MessageRunProgress, MessageStatus, RunProgressEntry, RunProgressItem } from '@/types/chat'
import { cn } from '@/lib/utils'

interface RunProgressTimelineProps {
  progress: MessageRunProgress
  status: MessageStatus
}

const MAX_VISIBLE_ITEMS = 5

const isTerminalMessageStatus = (status: MessageStatus): boolean =>
  status === MessageStatus.COMPLETED ||
  status === MessageStatus.INCOMPLETE ||
  status === MessageStatus.ERROR

const getElapsedSeconds = (startedAt: string, updatedAt: string): number => {
  const start = new Date(startedAt).getTime()
  const end = new Date(updatedAt).getTime()
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 0
  return Math.max(0, Math.round((end - start) / 1000))
}

const formatElapsedLabel = (seconds: number): string =>
  `${seconds} ${seconds === 1 ? 'second' : 'seconds'}`

const formatMoney = (rate: RunProgressItem['minRate']): string | null => {
  if (!rate) return null

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: rate.currency,
      maximumFractionDigits: 0,
    }).format(rate.amount)
  } catch {
    return `${rate.amount} ${rate.currency}`
  }
}

const getImageUrl = (item: RunProgressItem): string | null => {
  if (!item.mainImageUrl) return null
  return item.mainImageUrl.replace('{size}', '96x96')
}

const isHotelProgressItem = (item: RunProgressItem): boolean =>
  item.kind === 'hotel' || Boolean(item.hotelId || item.supplierHotelId)

const getMetricSubject = (entry: RunProgressEntry): 'hotels' | 'results' =>
  entry.items?.some(isHotelProgressItem) ? 'hotels' : 'results'

function MetricLine({ entry }: { entry: RunProgressEntry }) {
  const metrics = entry.metrics
  if (!metrics) return null
  const subject = getMetricSubject(entry)

  if (
    metrics.consideredCount !== undefined &&
    metrics.totalCandidateCount !== undefined &&
    metrics.totalCandidateCount > 0
  ) {
    return (
      <p className="text-muted-foreground mt-1 text-xs">
        {subject === 'hotels' ? (
          <>
            Considering{' '}
            <span className="text-foreground font-semibold">{metrics.consideredCount}</span> hotels
            out of{' '}
            <span className="text-foreground font-semibold">{metrics.totalCandidateCount}</span>
          </>
        ) : (
          <>
            Considering{' '}
            <span className="text-foreground font-semibold">{metrics.consideredCount}</span> of{' '}
            <span className="text-foreground font-semibold">{metrics.totalCandidateCount}</span>{' '}
            results
          </>
        )}
      </p>
    )
  }

  if (metrics.availableQuoteCount !== undefined) {
    return (
      <p className="text-muted-foreground mt-1 text-xs">
        <span className="text-foreground font-semibold">{metrics.availableQuoteCount}</span>{' '}
        {metrics.availableQuoteCount === 1 ? 'quote' : 'quotes'} created
      </p>
    )
  }

  if (metrics.candidateCount !== undefined) {
    return (
      <p className="text-muted-foreground mt-1 text-xs">
        <span className="text-foreground font-semibold">{metrics.candidateCount}</span> candidates
        found
      </p>
    )
  }

  return null
}

function ItemPreview({ item }: { item: RunProgressItem }) {
  const imageUrl = getImageUrl(item)
  const isHotel = isHotelProgressItem(item)
  const price = formatMoney(item.minRate)
  const label = item.label ?? item.hotelId ?? item.supplierHotelId ?? item.id ?? (isHotel ? 'Hotel' : 'Result')
  const FallbackIcon = isHotel ? Hotel : Sparkles

  return (
    <div className="border-border/70 bg-background/65 flex h-10 min-w-0 items-center gap-2 rounded-md border px-2">
      {imageUrl ? (
        <div
          className="bg-muted h-6 w-6 shrink-0 rounded bg-cover bg-center"
          style={{ backgroundImage: `url("${imageUrl}")` }}
          aria-hidden="true"
        />
      ) : (
        <div className="bg-muted text-muted-foreground flex h-6 w-6 shrink-0 items-center justify-center rounded">
          <FallbackIcon className="h-3.5 w-3.5" />
        </div>
      )}
      <span className="text-foreground min-w-0 flex-1 truncate text-xs font-semibold">{label}</span>
      {price && <span className="text-foreground shrink-0 text-xs font-semibold">{price}</span>}
    </div>
  )
}

function EntryRow({ entry }: { entry: RunProgressEntry }) {
  const items = entry.items?.slice(0, MAX_VISIBLE_ITEMS) ?? []
  const hiddenItemCount = Math.max(0, (entry.items?.length ?? 0) - MAX_VISIBLE_ITEMS)

  return (
    <li className="relative ps-5">
      <span className="bg-muted-foreground absolute start-0 top-2.5 h-1.5 w-1.5 rounded-full" />
      <div className="min-w-0">
        {entry.message && (
          <p className="text-muted-foreground text-[15px] leading-8 font-normal">
            {entry.message}
          </p>
        )}
        <MetricLine entry={entry} />
        {items.length > 0 && (
          <div className="mt-2 grid gap-1.5">
            {items.map((item, index) => (
              <ItemPreview
                key={`${item.kind ?? 'item'}-${item.id ?? item.hotelId ?? item.supplierHotelId ?? entry.seq}-${index}`}
                item={item}
              />
            ))}
            {hiddenItemCount > 0 && (
              <p className="text-muted-foreground px-2 text-xs">
                +{hiddenItemCount} more {hiddenItemCount === 1 ? 'item' : 'items'}
              </p>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

function EntryList({ entries }: { entries: MessageRunProgress['entries'] }) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="bg-border absolute top-2.5 bottom-2.5 start-[0.1875rem] w-px -translate-x-1/2 rounded-full rtl:translate-x-1/2"
      />
      <ol className="space-y-3">
        {entries.map(entry => (
          <EntryRow key={entry.seq} entry={entry} />
        ))}
      </ol>
    </div>
  )
}

export function RunProgressTimeline({ progress, status }: RunProgressTimelineProps) {
  const isTerminal = isTerminalMessageStatus(status)
  const [expanded, setExpanded] = React.useState(false)
  const [now, setNow] = React.useState(() => Date.now())

  React.useEffect(() => {
    if (isTerminal) {
      setExpanded(false)
    }
  }, [isTerminal])

  React.useEffect(() => {
    if (isTerminal) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [isTerminal])

  const elapsedSeconds = React.useMemo(() => {
    const updatedAt = isTerminal ? progress.updatedAt : new Date(now).toISOString()
    return getElapsedSeconds(progress.startedAt, updatedAt)
  }, [isTerminal, now, progress.startedAt, progress.updatedAt])

  const headerText = isTerminal
    ? `Thought for ${formatElapsedLabel(elapsedSeconds)}`
    : elapsedSeconds > 0
      ? `Thinking for ${formatElapsedLabel(elapsedSeconds)}`
      : 'Thinking'

  return (
    <div className="my-1 w-full max-w-xl">
      <button
        type="button"
        onClick={() => setExpanded(value => !value)}
        className="group inline-flex h-8 max-w-full cursor-pointer items-center gap-1.5 rounded-md px-1 text-start transition-colors"
        aria-expanded={expanded}
      >
        <span className={cn('flex h-5 w-5 shrink-0 items-center justify-center', 'text-primary')}>
          {isTerminal ? (
            <Clock3 className="h-3.5 w-3.5 stroke-[2.1]" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 stroke-[2.1]" />
          )}
        </span>
        <span
          className={cn(
            'truncate text-[15px] font-medium transition-colors',
            isTerminal
              ? 'text-muted-foreground group-hover:text-foreground'
              : 'timeline-badge-shimmer'
          )}
        >
          {headerText}
        </span>
        <ChevronRight
          className={cn(
            'text-muted-foreground group-hover:text-foreground mt-px h-3.5 w-3.5 shrink-0 transition-colors transition-transform rtl:rotate-180',
            expanded && 'rotate-90 rtl:rotate-90'
          )}
        />
      </button>

      {expanded ? (
        <div className="mt-2 overflow-hidden">
          <div className="max-w-xl py-1" style={{ paddingInlineStart: '0.6875rem' }}>
            <EntryList entries={progress.entries} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
