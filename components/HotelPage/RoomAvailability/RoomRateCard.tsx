'use client'

import * as React from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Bed, Shield, Utensils, Check, HelpCircle, Info } from 'lucide-react'
import { motion } from 'framer-motion'

import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { CancellationPolicyDto, TaxNotIncluded } from '@/types/RoomAvailabilityDto'
import type { SupportedCurrency } from '@/lib/currency/constants'
import { formatCurrency } from '@/lib/currency/display'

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
  const [isChildMealInfoOpen, setIsChildMealInfoOpen] = React.useState(false)
  const childMealInfoId = React.useId()
  const formattedPrice = React.useMemo(
    () =>
      formatCurrency(price, currencyCode, locale, {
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
          <div className="border-border/70 mb-4 flex items-center gap-3 border-b pb-4 sm:mb-4 sm:border-0">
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
                {bedding || t('beddingUnknown')}
              </h4>
              {/* <p className="text-muted-foreground mt-0.5 text-xs font-medium">
                {t('sleepsDescription', { defaultValue: 'Sleeps up to standard capacity' })}
              </p> */}
            </div>
          </div>

          {/* Benefits Grid */}
          <div className="hidden space-y-3 md:block">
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
                        <button
                          type="button"
                          aria-label={t('childMealsNotIncluded')}
                          className="text-muted-foreground hover:text-foreground inline-flex cursor-pointer items-center justify-center"
                        >
                          <Info size={14} />
                        </button>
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
                <span className="text-muted-foreground text-sm font-medium">
                  {t('standardRate')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Divider (Horizontal on mobile, Vertical on desktop) */}
        <div className="bg-border/70 hidden md:block md:h-auto md:w-px" />

        {/* Right Section: Price & Action */}
        <div className="sm:bg-muted/20 flex flex-col justify-between p-5 md:w-[240px] md:p-6">
          <div className="flex items-start justify-between gap-4 md:flex-col md:items-end md:gap-1">
            <div className="space-y-3 md:hidden">
              {/* Free Cancellation */}
              {freeCancellation && (
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5">
                    <Check
                      size={16}
                      className="text-green-600 dark:text-green-500"
                      strokeWidth={3}
                    />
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
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-semibold text-green-700 dark:text-green-400">
                        {showMeal}
                      </span>
                      {noChildMeal && (
                        <button
                          type="button"
                          aria-expanded={isChildMealInfoOpen}
                          aria-controls={childMealInfoId}
                          aria-label={t('childMealsNotIncluded')}
                          onClick={() => setIsChildMealInfoOpen(open => !open)}
                          className="text-muted-foreground hover:text-foreground inline-flex cursor-pointer items-center justify-center"
                        >
                          <Info size={14} />
                        </button>
                      )}
                    </div>
                    {noChildMeal && (
                      <motion.div
                        id={childMealInfoId}
                        initial={false}
                        animate={
                          isChildMealInfoOpen
                            ? { height: 'auto', opacity: 1, marginTop: 6 }
                            : { height: 0, opacity: 0, marginTop: 0 }
                        }
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="overflow-hidden"
                      >
                        <p className="text-muted-foreground text-xs font-medium">
                          {t('childMealsNotIncluded')}
                        </p>
                      </motion.div>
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
                  <span className="text-muted-foreground text-sm font-medium">
                    {t('standardRate')}
                  </span>
                </div>
              )}
            </div>
            <div className="text-end">
              <span className="text-muted-foreground mb-1 block text-xs font-semibold tracking-wider">
                {t('totalPrice')}
              </span>
              <div className="flex items-baseline justify-end gap-1">
                <span className="text-foreground text-xl font-bold tracking-tight tabular-nums md:text-2xl">
                  {formattedPrice ?? price}
                </span>
              </div>
              <div className="mt-2 space-y-1 text-end">
                {!groupedTaxes ? (
                  <p className="text-muted-foreground text-[11px] font-medium">
                    {t('includesTaxesShort')}
                  </p>
                ) : (
                  <>
                    <p className="text-muted-foreground text-[11px] font-medium">
                      {t('taxesNotIncludedShort')}
                    </p>
                    <div className="space-y-1">
                      {groupedTaxes.map((tax, idx) => (
                        <p key={idx} className="text-foreground text-sm font-semibold tabular-nums">
                          +{' '}
                          {formatCurrency(tax.amount, tax.currency, locale, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Mobile-only divider for visual separation within the price block */}
            <div className="hidden" />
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
