'use client'

import React from 'react'
import {
  BedDouble,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock3,
  Hotel,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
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

function EntryIcon({ entry }: { entry: RunProgressEntry }) {
  const className = 'text-muted-foreground h-3.5 w-3.5'

  if (entry.status === 'completed' || entry.status === 'succeeded') {
    return <CheckCircle2 className={className} />
  }

  if (entry.status === 'failed' || entry.status === 'error') {
    return <XCircle className={className} />
  }

  if (entry.phase?.includes('availability')) {
    return <BedDouble className={className} />
  }

  if (entry.phase?.includes('search') || entry.metrics?.consideredCount) {
    return <Search className={className} />
  }

  return <Circle className={className} />
}

const getImageUrl = (item: RunProgressItem): string | null => {
  if (!item.mainImageUrl) return null
  return item.mainImageUrl.replace('{size}', '96x96')
}

function MetricLine({ entry }: { entry: RunProgressEntry }) {
  const metrics = entry.metrics
  if (!metrics) return null

  if (
    metrics.consideredCount !== undefined &&
    metrics.totalCandidateCount !== undefined &&
    metrics.totalCandidateCount > 0
  ) {
    return (
      <p className="text-muted-foreground mt-1 text-xs">
        Considering <span className="text-foreground font-semibold">{metrics.consideredCount}</span>{' '}
        hotels out of{' '}
        <span className="text-foreground font-semibold">{metrics.totalCandidateCount}</span>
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
  const price = formatMoney(item.minRate)
  const label = item.label ?? item.hotelId ?? item.supplierHotelId ?? item.id ?? 'Hotel'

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
          <Hotel className="h-3.5 w-3.5" />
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
    <li className="relative ps-6">
      <span className="bg-background absolute start-0 top-0.5 flex h-4 w-4 items-center justify-center rounded-full">
        <EntryIcon entry={entry} />
      </span>
      <div className="min-w-0">
        {entry.message && (
          <p className="text-muted-foreground text-sm leading-5 font-medium">{entry.message}</p>
        )}
        <MetricLine entry={entry} />
        {items.length > 0 && (
          <div className="mt-2 grid gap-1.5">
            {items.map((item, index) => (
              <ItemPreview
                key={`${item.id ?? item.hotelId ?? item.supplierHotelId ?? entry.seq}-${index}`}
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

export function RunProgressTimeline({ progress, status }: RunProgressTimelineProps) {
  const isTerminal = isTerminalMessageStatus(status)
  const [expanded, setExpanded] = React.useState(!isTerminal)
  const [now, setNow] = React.useState(() => Date.now())
  const previousTerminalRef = React.useRef(isTerminal)
  const latestEntry = progress.entries.at(-1)

  React.useEffect(() => {
    const wasTerminal = previousTerminalRef.current
    previousTerminalRef.current = isTerminal

    if (!wasTerminal && isTerminal) {
      setExpanded(false)
    } else if (wasTerminal && !isTerminal) {
      setExpanded(true)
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
    ? `Thought for ${elapsedSeconds}s`
    : elapsedSeconds > 0
      ? `Thinking for ${elapsedSeconds}s`
      : 'Thinking'

  return (
    <div className="my-1 w-full max-w-xl">
      <button
        type="button"
        onClick={() => setExpanded(value => !value)}
        className={cn(
          'border-border/70 bg-muted/45 hover:bg-muted/65 inline-flex h-9 max-w-full items-center gap-2 rounded-full border px-2.5 text-start transition-colors',
          !isTerminal && 'shadow-xs'
        )}
        aria-expanded={expanded}
      >
        <span className="bg-background text-primary flex h-6 w-6 shrink-0 items-center justify-center rounded-full shadow-xs">
          {isTerminal ? <Clock3 className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
        </span>
        <span className="text-foreground truncate text-sm font-semibold">{headerText}</span>
        <ChevronDown
          className={cn(
            'text-muted-foreground h-3.5 w-3.5 shrink-0 transition-transform',
            expanded && 'rotate-180'
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="border-border/70 bg-muted/20 mt-2 max-w-xl rounded-lg border p-3">
              {latestEntry?.message && !isTerminal && (
                <p className="text-muted-foreground mb-3 text-sm font-medium">
                  {latestEntry.message}
                </p>
              )}
              <ol className="border-border/70 space-y-3 border-s">
                {progress.entries.map(entry => (
                  <EntryRow key={entry.seq} entry={entry} />
                ))}
              </ol>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
