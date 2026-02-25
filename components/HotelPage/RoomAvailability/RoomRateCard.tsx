'use client'

import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Bed, Shield, Utensils, Check, HelpCircle, Info } from 'lucide-react'
import { motion } from 'framer-motion'

import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { CancellationPolicyDto, TaxNotIncluded } from '@/types/RoomAvailabilityDto'
import { getDirection } from '@/i18n/shared'
import type { SupportedCurrency } from '@/lib/currency/constants'
import { formatCurrencyAmount, formatCurrencyParts } from '@/lib/currency/display'

export interface RoomRateCardProps {
  bedding?: string
  showMeal?: string
  noChildMeal?: boolean
  freeCancellation: boolean
  cancellationPolicy: CancellationPolicyDto
  price: string
  currencyCode: SupportedCurrency
  taxesNotIncluded?: TaxNotIncluded[]
  onReserve: () => void
  disabled?: boolean
  className?: string
}

const BedQuestionIcon: React.FC<{ size?: 'small' | 'default' | 'large' }> = ({
  size = 'default',
}) => {
  const sizeConfig = {
    small: { bed: 20, badge: 12, offset: '-top-0.5 -right-0.5' },
    default: { bed: 32, badge: 16, offset: '-top-1 -right-1' },
    large: { bed: 48, badge: 24, offset: '-top-1.5 -right-1.5' },
  }

  const config = sizeConfig[size]

  return (
    <div className="relative inline-block">
      <Bed size={config.bed} className="text-foreground" strokeWidth={2} />
      <HelpCircle
        size={config.badge}
        className={cn('bg-background text-primary absolute rounded-full', config.offset)}
        strokeWidth={2.5}
      />
    </div>
  )
}

export function RoomRateCard({
  bedding,
  showMeal,
  noChildMeal,
  freeCancellation,
  cancellationPolicy,
  price,
  currencyCode,
  taxesNotIncluded = [],
  onReserve,
  disabled,
  className,
}: RoomRateCardProps) {
  const t = useTranslations('hotel.rooms.rate')
  const locale = useLocale()
  const isRTL = getDirection(locale) === 'rtl'
  const formattedPrice = React.useMemo(
    () =>
      formatCurrencyParts(price, currencyCode, locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }),
    [currencyCode, locale, price]
  )

  // Group taxes by currency and sum amounts
  const groupedTaxes = React.useMemo(() => {
    if (taxesNotIncluded.length === 0) return null

    const grouped = taxesNotIncluded.reduce(
      (acc, tax) => {
        const existing = acc.find(g => g.currency === tax.currency)
        if (existing) {
          existing.amount += Number.parseFloat(tax.amount)
        } else {
          acc.push({ currency: tax.currency, amount: Number.parseFloat(tax.amount) })
        }
        return acc
      },
      [] as { currency: string; amount: number }[]
    )

    return grouped
  }, [taxesNotIncluded])

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'border-border/70 bg-card relative overflow-hidden rounded-3xl border transition-colors duration-200',
        className
      )}
    >
      <div className="flex flex-col md:flex-row">
        {/* Left Section: Rate Details */}
        <div className="flex-1 p-5 md:p-6">
          {/* Bedding Header */}
          <div className="mb-4 flex items-center gap-3">
            {bedding ? (
              <div className="bg-primary/12 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                <Bed size={20} strokeWidth={2.5} />
              </div>
            ) : (
              <div className="bg-muted text-muted-foreground flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                <BedQuestionIcon size="small" />
              </div>
            )}
            <div>
              <h4 className="text-foreground text-base leading-tight font-semibold capitalize">
                {bedding || 'Various bed types'}
              </h4>
              {/* <p className="text-muted-foreground mt-0.5 text-xs font-medium">
                {t('sleepsDescription', { defaultValue: 'Sleeps up to standard capacity' })}
              </p> */}
            </div>
          </div>

          {/* Benefits Grid */}
          <div className="space-y-3">
            {/* Free Cancellation */}
            {freeCancellation && (
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5">
                  <Check size={16} className="text-green-600 dark:text-green-500" strokeWidth={3} />
                </div>
                <div>
                  <span className="block text-sm font-semibold text-green-700 dark:text-green-400">
                    {t('freeCancellation')}
                  </span>
                  {cancellationPolicy.freeCancellationBefore && (
                    <span className="text-muted-foreground mt-0.5 block text-xs font-medium">
                      {t('freeUntil')}{' '}
                      {new Date(cancellationPolicy.freeCancellationBefore).toLocaleDateString(
                        locale,
                        {
                          month: 'short',
                          day: 'numeric',
                        }
                      )}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Meal Plan */}
            {showMeal && (
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5">
                  <Utensils
                    size={16}
                    className="text-green-600 dark:text-green-500"
                    strokeWidth={2.5}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-semibold text-green-700 dark:text-green-400">
                    {showMeal}
                  </span>
                  {noChildMeal && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info size={14} className="text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{t('childMealsNotIncluded')}</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
              </div>
            )}

            {/* Fallback if no specific benefits (optional, keeps layout consistent) */}
            {!freeCancellation && !showMeal && (
              <div className="flex items-start gap-2.5 opacity-50">
                <div className="mt-0.5">
                  <Shield size={16} className="text-muted-foreground" />
                </div>
                <span className="text-muted-foreground text-sm font-medium">Standard Rate</span>
              </div>
            )}
          </div>
        </div>

        {/* Divider (Horizontal on mobile, Vertical on desktop) */}
        <div className="bg-border/70 h-px w-full md:h-auto md:w-px" />

        {/* Right Section: Price & Action */}
        <div className="bg-muted/20 flex flex-col justify-between p-5 md:w-[240px] md:p-6">
          <div className="flex flex-row items-center justify-between md:flex-col md:items-end md:gap-1">
            <div className="text-end">
              <span className="text-muted-foreground mb-1 block text-xs font-semibold tracking-wider uppercase">
                {t('totalPrice')}
              </span>
              <div className="flex items-baseline justify-end gap-1">
                <span className="text-foreground text-base font-semibold">
                  {formattedPrice?.currencyToken ?? currencyCode}
                </span>
                <span className="text-foreground text-3xl font-bold tracking-tight">
                  {formattedPrice?.numberPart ?? price}
                </span>
              </div>
            </div>

            {/* Mobile-only divider for visual separation within the price block */}
            <div className="hidden" />
          </div>

          <div className="mt-2 text-end">
            {!groupedTaxes ? (
              <p className="text-muted-foreground text-xs font-medium">{t('includesTaxes')}</p>
            ) : (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="group flex cursor-help flex-col items-end">
                    <p className="text-muted-foreground border-muted-foreground/50 group-hover:border-primary border-b border-dashed text-xs font-medium transition-colors">
                      + Taxes & fees
                    </p>
                  </div>
                </TooltipTrigger>
                <TooltipContent side={isRTL ? 'right' : 'left'} className="p-3">
                  <div className="space-y-1.5">
                    <p className="mb-1 border-b pb-1 text-xs font-semibold">Taxes not included:</p>
                    {groupedTaxes.map((tax, idx) => (
                      <div key={idx} className="flex justify-between gap-4 text-xs">
                        <span>Tax</span>
                        <span className="font-mono">
                          {formatCurrencyAmount(tax.amount, tax.currency, locale, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          }) ?? `${tax.amount.toFixed(2)} ${tax.currency}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </TooltipContent>
              </Tooltip>
            )}
          </div>

          <div className="border-border/50 mt-6 border-t pt-4 md:border-0 md:pt-0">
            <Button
              onClick={onReserve}
              disabled={disabled}
              size="lg"
              className="h-12 w-full rounded-xl text-base font-semibold"
            >
              {t('reserve')}
            </Button>
            <p className="text-muted-foreground mt-2 text-center text-[10px] font-medium">
              {t('confirmationInstant', { defaultValue: 'Instant confirmation' })}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
