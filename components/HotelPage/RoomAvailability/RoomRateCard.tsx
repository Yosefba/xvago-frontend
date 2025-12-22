'use client'

import * as React from 'react'
import { useTranslations } from 'next-intl'
import { Bed, Shield, Utensils } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { CancellationPolicyDto, TaxNotIncluded } from '@/types/RoomAvailabilityDto'

export interface RoomRateCardProps {
  bedding?: string
  showMeal?: string
  freeCancellation: boolean
  cancellationPolicy: CancellationPolicyDto
  price: string
  taxesNotIncluded?: TaxNotIncluded[]
  onReserve: () => void
  disabled?: boolean
  className?: string
}

function formatNumberMaybe(value: string) {
  const n = Number(value)
  return Number.isFinite(n) ? n.toString() : value
}

export function RoomRateCard({
  bedding,
  showMeal,
  freeCancellation,
  cancellationPolicy,
  price,
  taxesNotIncluded = [],
  onReserve,
  disabled,
  className,
}: RoomRateCardProps) {
  const t = useTranslations('hotel.rooms.rate')

  const hasTaxesNotIncluded = taxesNotIncluded.length > 0

  return (
    <div
      className={cn(
        'border-border bg-card grid gap-4 rounded-2xl border p-4 md:grid-cols-[1fr_auto] md:items-center md:gap-6 md:p-5',
        className
      )}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {freeCancellation ? (
            <div className="border-border bg-muted inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold">
              <Shield className="h-4 w-4 text-green-600 dark:text-green-400" aria-hidden="true" />
              <span>{t('freeCancellation')}</span>
            </div>
          ) : null}

          {showMeal ? (
            <div className="border-border bg-muted inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold">
              <Utensils className="h-4 w-4 text-green-600 dark:text-green-400" aria-hidden="true" />
              <span>{showMeal}</span>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <div className="text-muted-foreground inline-flex items-center gap-2">
            <Bed className="h-4 w-4" aria-hidden="true" />
            <span className="font-medium">
              {bedding || t('beddingUnknown', { defaultValue: 'Various bed types' })}
            </span>
          </div>

          {cancellationPolicy.freeCancellationBefore ? (
            <div className="text-muted-foreground">
              {t('freeUntil')}{' '}
              <span className="text-foreground font-semibold">
                {new Date(cancellationPolicy.freeCancellationBefore).toLocaleString()}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 md:flex-col md:items-end md:justify-start">
        <div className="text-right">
          <div className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            {t('totalPrice')}
          </div>
          <div className="text-primary flex items-baseline justify-end gap-1 text-2xl font-bold">
            <span aria-hidden="true">€</span>
            <span>{formatNumberMaybe(price)}</span>
          </div>
          <div className="text-muted-foreground text-xs font-medium">
            {hasTaxesNotIncluded
              ? t('taxesNotIncludedShort', { defaultValue: 'Taxes not included' })
              : t('includesTaxes')}
          </div>
        </div>

        <Button
          type="button"
          size="lg"
          className="min-w-[160px] rounded-xl"
          onClick={onReserve}
          disabled={disabled}
        >
          {t('reserve')}
        </Button>
      </div>
    </div>
  )
}
