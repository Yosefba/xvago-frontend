import type { ReactNode } from 'react'
import {
  ChevronRight,
  Clock,
  ExternalLink,
  Globe2,
  Info,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ExploreAttraction } from '@/lib/api/explore'
import { formatHost } from '../_lib/exploreFormatting'

export function AttractionOverview({ item }: { item: ExploreAttraction }) {
  const hasDetails = Boolean(
    item.details?.addressLines?.length ||
    item.details?.websiteUrl ||
    item.details?.phone ||
    item.details?.openingHours ||
    item.details?.admissionRequired !== undefined
  )

  return (
    <section id="attraction-overview" className="scroll-mt-14 space-y-5">
      {item.subtitle ? (
        <div className="space-y-2">
          <h3 className="text-base font-semibold text-pretty">Overview</h3>
          <p className="text-muted-foreground text-sm leading-6 text-pretty">{item.subtitle}</p>
        </div>
      ) : null}
      {hasDetails ? <UsefulDetailsGrid item={item} /> : null}
      {!item.subtitle && !hasDetails ? (
        <div className="bg-muted/30 text-muted-foreground rounded-md border p-4 text-sm">
          Useful details are still being prepared for this attraction.
        </div>
      ) : null}
    </section>
  )
}

export function UsefulDetailsGrid({ item }: { item: ExploreAttraction }) {
  const details = item.details

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {details?.addressLines?.length ? (
        <DetailBlock icon={MapPin} title="Address">
          <div className="space-y-0.5">
            {details.addressLines.map(line => (
              <p key={line} className="break-words">
                {line}
              </p>
            ))}
          </div>
          {details.directionsUrl ? (
            <a
              href={details.directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="focus-visible:ring-ring mt-2 inline-flex items-center gap-1 rounded-sm text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
            >
              Get Directions
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </DetailBlock>
      ) : null}

      <div className="space-y-5">
        {details?.websiteUrl ? (
          <DetailBlock icon={Globe2} title="Website">
            <a
              href={details.websiteUrl}
              target="_blank"
              rel="noreferrer"
              className="focus-visible:ring-ring inline-flex max-w-full items-center gap-1 rounded-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              <span className="truncate">{formatHost(details.websiteUrl)}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </DetailBlock>
        ) : null}
        {details?.phone ? (
          <DetailBlock icon={Phone} title="Phone">
            <a
              href={`tel:${details.phone}`}
              className="focus-visible:ring-ring inline-flex max-w-full truncate rounded-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              {details.phone}
            </a>
          </DetailBlock>
        ) : null}
        {details?.admissionRequired !== undefined ? (
          <DetailBlock icon={Info} title="Admission">
            <p>{details.admissionRequired ? 'Admission may be required' : 'Free to enter'}</p>
          </DetailBlock>
        ) : null}
      </div>

      {details?.openingHours ? (
        <DetailBlock icon={Clock} title="Hours of Operation">
          <p className="font-medium text-emerald-600">
            {details.openingHours.summary ?? 'Available'}
          </p>
          <div className="mt-1 space-y-0.5">
            {details.openingHours.lines.slice(0, 8).map(line => (
              <p key={line} className="break-words">
                {line}
              </p>
            ))}
          </div>
        </DetailBlock>
      ) : null}
    </div>
  )
}

export function LocationPanel({ item }: { item: ExploreAttraction }) {
  return (
    <section id="attraction-location" className="scroll-mt-14 space-y-5">
      <h3 className="text-lg font-semibold">Location</h3>
      <UsefulDetailsGrid item={item} />
      {item.latitude !== undefined && item.longitude !== undefined ? (
        <div className="bg-muted/20 rounded-md border p-4">
          <p className="text-sm font-medium">Coordinates</p>
          <p className="text-muted-foreground mt-1 text-sm">
            {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
          </p>
          {item.details?.directionsUrl ? (
            <a
              href={item.details.directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="focus-visible:ring-ring mt-3 inline-flex h-10 touch-manipulation items-center gap-2 rounded-md border px-3 text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              Directions
            </a>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}

function DetailBlock({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
}) {
  return (
    <div className="grid min-w-0 grid-cols-[18px_1fr] gap-2 text-sm">
      <Icon className="text-muted-foreground mt-0.5 h-4 w-4" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <div className="text-muted-foreground mt-1 min-w-0">{children}</div>
      </div>
    </div>
  )
}
