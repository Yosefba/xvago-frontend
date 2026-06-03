'use client'

import { Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import type {
  ThingsToDoTravelArtifact,
  TravelArtifactHotelSearch,
  TravelArtifactMessageContent,
} from '@/types/searchResultDto'
import { TravelHotelArtifact } from './TravelHotelArtifact'
import { TravelThingsToDoArtifact } from './TravelThingsToDoArtifact'

interface TravelArtifactRendererProps {
  messageId: string
  content: TravelArtifactMessageContent
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const readString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined

const formatStatus = (value: string): string =>
  value
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\w/, character => character.toUpperCase())

const isHotelSearchArtifact = (value: unknown): value is TravelArtifactHotelSearch =>
  isRecord(value) && value.kind === 'hotel_search'

const isThingsToDoArtifact = (value: unknown): value is ThingsToDoTravelArtifact =>
  isRecord(value) && value.kind === 'things_to_do'

function UnknownTravelArtifactFallback({ content }: { content: TravelArtifactMessageContent }) {
  const artifact = content.artifact
  const title = readString(artifact.title) ?? 'Travel update'
  const summary = readString(content.summary) ?? readString(content.text)
  const status = readString(artifact.status)

  return (
    <div className="border-border bg-background/80 my-1 w-full max-w-xl rounded-lg border p-4 shadow-xs">
      <div className="flex min-w-0 gap-3">
        <div className="bg-muted text-muted-foreground mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <p className="text-foreground min-w-0 truncate text-sm font-semibold">{title}</p>
            {status && (
              <span
                className={cn(
                  'border-border bg-muted/70 text-muted-foreground rounded-md border px-1.5 py-0.5',
                  'text-[11px] leading-none font-medium'
                )}
              >
                {formatStatus(status)}
              </span>
            )}
          </div>
          {summary && (
            <p className="text-muted-foreground mt-1 line-clamp-3 text-sm leading-5">{summary}</p>
          )}
        </div>
      </div>
    </div>
  )
}

export function TravelArtifactRenderer({ messageId, content }: TravelArtifactRendererProps) {
  if (isHotelSearchArtifact(content.artifact)) {
    return (
      <TravelHotelArtifact
        messageId={messageId}
        content={{
          ...content,
          artifact: content.artifact,
        }}
      />
    )
  }

  if (isThingsToDoArtifact(content.artifact)) {
    return (
      <TravelThingsToDoArtifact
        content={{
          ...content,
          artifact: content.artifact,
        }}
      />
    )
  }

  return <UnknownTravelArtifactFallback content={content} />
}
