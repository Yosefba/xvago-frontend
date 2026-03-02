'use client'

import React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Bed, Utensils, Shield, Clock, AlertCircle, HelpCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { DEFAULT_CURRENCY } from '@/lib/currency/constants'
import { formatCurrencyAmount, formatCurrencyParts } from '@/lib/currency/display'

import { CancellationPolicyDto, TaxNotIncluded } from '@/types/RoomAvailabilityDto'

interface RateOptionProps {
  bedding?: string
  showMeal?: string
  noChildMeal?: boolean
  allotment: number
  freeCancellation: boolean
  cancellationPolicy: CancellationPolicyDto
  price: string
  currencyCode?: string
  taxesNotIncluded?: TaxNotIncluded[]
  onBook: () => void
  isDisabled?: boolean
  index?: number
}

// Simple BedQuestionIcon replacement using lucide icons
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

export const RateOption: React.FC<RateOptionProps> = React.memo(
  ({
    bedding,
    showMeal,
    noChildMeal,
    freeCancellation,
    cancellationPolicy,
    price,
    currencyCode = DEFAULT_CURRENCY,
    taxesNotIncluded = [],
    onBook,
    isDisabled,
    index = 0,
  }) => {
    const t = useTranslations('hotel.rooms.rate')
    const locale = useLocale()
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
            existing.amount += parseFloat(tax.amount)
          } else {
            acc.push({ currency: tax.currency, amount: parseFloat(tax.amount) })
          }
          return acc
        },
        [] as { currency: string; amount: number }[]
      )

      return grouped
    }, [taxesNotIncluded])

    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.05, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <div className="border-border bg-card relative grid grid-cols-1 gap-5 overflow-hidden rounded-2xl border p-5 transition-all duration-300 ease-[cubic-bezier(0.22,0.61,0.36,1)] sm:grid-cols-[1fr_auto] sm:gap-6 md:p-6">
          {/* Left: Details */}
          <div>
            {/* Bedding */}
            <div className="mb-5 flex items-center gap-2.5">
              {bedding ? (
                <div className="border-border bg-muted flex h-8 w-8 items-center justify-center rounded-md border">
                  <Bed size={16} className="text-muted-foreground" strokeWidth={2} />
                </div>
              ) : (
                <BedQuestionIcon size="small" />
              )}
              <p className="text-foreground text-[0.9375rem] font-semibold tracking-[-0.01em] capitalize">
                {bedding || 'Various bed types'}
              </p>
            </div>

            {/* Value Props & Features */}
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              {freeCancellation && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <div className="border-border inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5">
                    <Shield
                      size={14}
                      className="text-green-600 dark:text-green-400"
                      strokeWidth={2.5}
                    />
                    <span className="text-muted-foreground text-[0.8125rem] font-semibold tracking-[-0.005em]">
                      {t('freeCancellation')}
                    </span>
                  </div>
                </motion.div>
              )}

              {showMeal && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.15 }}
                >
                  {noChildMeal ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="border-border inline-flex cursor-pointer items-center gap-2 rounded-md border px-2 py-2">
                          <Utensils
                            size={13}
                            className="text-green-600 dark:text-green-400"
                            strokeWidth={2.5}
                          />
                          <span className="text-muted-foreground text-[0.8125rem] font-semibold tracking-[-0.005em]">
                            {showMeal}
                          </span>
                          <AlertCircle
                            size={13}
                            className="text-orange-600 dark:text-orange-400"
                            strokeWidth={2.5}
                          />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <p>{t('childMealsNotIncluded')}</p>
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <div className="border-border inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5">
                      <Utensils
                        size={13}
                        className="text-green-600 dark:text-green-400"
                        strokeWidth={2.5}
                      />
                      <span className="text-muted-foreground text-[0.8125rem] font-semibold tracking-[-0.005em]">
                        {showMeal}
                      </span>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            {/* Cancellation Policy */}
            {cancellationPolicy.freeCancellationBefore && (
              <div className="mt-4 flex items-center gap-2">
                <Clock size={14} className="text-muted-foreground" strokeWidth={2} />
                <p className="text-muted-foreground text-[0.8125rem] font-medium tracking-[-0.005em]">
                  {t('freeUntil')}{' '}
                  <span className="text-foreground font-semibold">
                    {new Date(cancellationPolicy.freeCancellationBefore).toLocaleString(locale, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                      timeZoneName: 'shortGeneric',
                    })}
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* Right: Price & CTA */}
          <div className="flex w-full flex-row items-center justify-between gap-4 md:w-auto md:flex-col md:items-end md:justify-start">
            {/* Price */}
            <div className="flex flex-col items-start md:items-end">
              <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                {t('totalPrice')}
              </span>
              <div className="-mt-1 flex items-baseline gap-1">
                <span className="text-primary text-xl font-bold md:text-2xl">
                  {formattedPrice?.currencyToken ?? currencyCode}
                </span>
                <span className="text-primary text-xl font-bold md:text-2xl">
                  {formattedPrice?.numberPart ?? price}
                </span>
              </div>
              {!groupedTaxes ? (
                <span className="text-muted-foreground text-xs font-medium">
                  {t('includesTaxes')}
                </span>
              ) : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="text-muted-foreground max-w-[140px] truncate text-xs font-medium md:max-w-[160px]">
                      +{' '}
                      {groupedTaxes
                        .map(
                          tax =>
                            formatCurrencyAmount(tax.amount, tax.currency, locale, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            }) ?? `${tax.amount.toFixed(2)} ${tax.currency}`
                        )
                        .join(', ')}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    <div className="space-y-1">
                      <p className="font-semibold">Taxes not included:</p>
                      {groupedTaxes.map((tax, idx) => (
                        <p key={idx}>
                          {formatCurrencyAmount(tax.amount, tax.currency, locale, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          }) ?? `${tax.amount.toFixed(2)} ${tax.currency}`}
                        </p>
                      ))}
                    </div>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>

            {/* Book Button */}
            <Button
              size="lg"
              className="h-12 min-w-[140px] shrink-0 rounded-xl shadow-sm md:min-w-[160px]"
              onClick={onBook}
              disabled={isDisabled}
            >
              {t('reserve')}
            </Button>
          </div>
        </div>
      </motion.div>
    )
  }
)

RateOption.displayName = 'RateOption'
