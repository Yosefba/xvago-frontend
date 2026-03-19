'use client'

import React, { useEffect, useCallback, useId, useMemo, useRef, useState } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { Dialog, DialogOverlay, DialogPortal, DialogTitle } from '@/components/ui/dialog'
import { VisuallyHidden } from '@/components/ui/visually-hidden'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { X, Search, ChevronLeft, ChevronRight, Globe, CalendarDays, Users } from 'lucide-react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { cn } from '@/lib/utils'
import { useSearch } from '@/contexts/SearchContext'
import { useHotelSearch, SearchResults } from '@/components/HotelSearchBox'
import { DatePickerContent } from '@/components/HotelSearchBox/DatePickerContent'
import { OccupancyPickerContent } from '@/components/HotelSearchBox/OccupancyPickerContent'
import { AnimatePresence, motion } from 'framer-motion'
import { getDateRangeTextWithYear, getTotalGuests } from './utils/formatters'
import { usePopularDestinations } from '@/hooks/usePopularDestinations'
import type { SearchOption } from '@/types/search'
import type { Destination } from '@/lib/api/destinations'
import { getDirection } from '@/i18n/shared'

interface FullScreenSearchDialogProps {
  open: boolean
  onClose: () => void
  onSearch?: () => void
}

type SearchStep = 'destination' | 'dates' | 'occupancy'

// Custom DialogContent with slide-up animation
const SlideUpDialogContent = ({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>) => (
  <DialogPortal>
    <DialogOverlay className="bg-black/38" />
    <DialogPrimitive.Content
      className={cn(
        'bg-dialog fixed inset-0 z-50 flex flex-col',
        'data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=open]:duration-300',
        'data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=closed]:duration-200',
        className
      )}
      {...props}
    >
      {children}
    </DialogPrimitive.Content>
  </DialogPortal>
)

export const FullScreenSearchDialog: React.FC<FullScreenSearchDialogProps> = ({
  open,
  onClose,
  onSearch,
}) => {
  const t = useTranslations('searchWidget.fullscreen')
  const locale = useLocale()
  const isRTL = getDirection(locale) === 'rtl'
  const sharedId = useId()
  const {
    selectedDestination,
    dateRange,
    setDateRange,
    occupancy,
    setOccupancy,
    setSelectedDestination,
    performSearch,
    isNavigationPending,
    searchWidgetTab,
    setSearchWidgetTab,
  } = useSearch()

  const [activeStep, setActiveStep] = useState<SearchStep>('dates')
  const destinationInputRef = useRef<HTMLInputElement>(null)
  const datesPanelRef = useRef<HTMLDivElement>(null)
  const occupancyPanelRef = useRef<HTMLDivElement>(null)
  const [destinationOverlayOpen, setDestinationOverlayOpen] = useState(false)
  const lastNonDestinationStepRef = useRef<SearchStep>('dates')

  // Hotel search functionality
  const {
    inputValue,
    setInputValue,
    handleInputChange,
    triggerSearch,
    options,
    loading,
    error,
    recentSearches,
    saveToRecentSearches,
    clearRecentSearches,
  } = useHotelSearch()

  // Popular destinations for empty state
  const {
    domesticDestinations,
    internationalDestinations,
    country,
    isLoading: isLoadingPopularDestinations,
  } = usePopularDestinations()

  // Sync input value with selected destination
  useEffect(() => {
    if (selectedDestination) {
      // Use destinationLocalized for popular destinations, name for others
      const displayName =
        selectedDestination.type === 'popular_destination'
          ? selectedDestination.destinationLocalized
          : selectedDestination.name
      setInputValue(displayName)
    }
  }, [selectedDestination, setInputValue])

  // Sync activeStep with searchWidgetTab when dialog opens
  useEffect(() => {
    if (!open || searchWidgetTab === null) return

    // Map tab index to step: 0=destination, 1=dates, 2=occupancy
    const stepMap: Record<0 | 1 | 2, SearchStep> = {
      0: 'destination',
      1: 'dates',
      2: 'occupancy',
    }
    const newStep = stepMap[searchWidgetTab]
    if (newStep && newStep !== activeStep) {
      // Use functional update to avoid direct setState in effect
      requestAnimationFrame(() => {
        setActiveStep(newStep)
        // If destination tab, open the overlay
        if (searchWidgetTab === 0) {
          setDestinationOverlayOpen(true)
        }
      })
    }
    // Clear the tab after syncing (one-time signal)
    setSearchWidgetTab(null)
  }, [open, searchWidgetTab, activeStep, setSearchWidgetTab])

  // Handle auto-opening destination overlay when dialog opens without a destination
  const handleOpenAutoFocus = useCallback(
    (e: Event) => {
      if (!selectedDestination) {
        e.preventDefault()
        setDestinationOverlayOpen(true)
        setTimeout(() => destinationInputRef.current?.focus(), 120)
      }
    },
    [selectedDestination]
  )

  // Focus active panel after step changes (helps "auto-open" feeling on mobile)
  useEffect(() => {
    if (!open) return

    const target =
      activeStep === 'dates'
        ? datesPanelRef.current
        : activeStep === 'occupancy'
          ? occupancyPanelRef.current
          : null

    if (!target) return

    requestAnimationFrame(() => {
      target.focus({ preventScroll: true })
    })
  }, [activeStep, open])

  // Handle option selection from search results
  const handleOptionClick = useCallback(
    (option: SearchOption) => {
      saveToRecentSearches(option)
      setSelectedDestination(option)
      // Use destinationLocalized for popular destinations, name for others
      const displayName =
        option.type === 'popular_destination' ? option.destinationLocalized : option.name
      setInputValue(displayName)
      // Move to next step
      setActiveStep('dates')
      setDestinationOverlayOpen(false)
      destinationInputRef.current?.blur()
    },
    [setSelectedDestination, setInputValue, saveToRecentSearches]
  )

  // Handle popular destination card click - select and switch to dates step
  const handlePopularDestinationClick = useCallback(
    (destination: Destination) => {
      const option: SearchOption = {
        type: 'popular_destination',
        ...destination,
      }
      setSelectedDestination(option)
      setInputValue(destination.destinationLocalized)
      // Move to dates step and close destination overlay
      setActiveStep('dates')
      setDestinationOverlayOpen(false)
      destinationInputRef.current?.blur()
    },
    [setSelectedDestination, setInputValue]
  )

  // Handle date change
  const handleDatesChange = useCallback(
    (checkIn: Date | null, checkOut: Date | null) => {
      setDateRange({ checkIn, checkOut })
    },
    [setDateRange]
  )

  // Handle occupancy change
  const handleOccupancyChange = useCallback(
    (newOccupancy: typeof occupancy) => {
      setOccupancy(newOccupancy)
    },
    [setOccupancy]
  )

  const handleSearch = () => {
    if (selectedDestination && dateRange.checkIn && dateRange.checkOut && !isNavigationPending) {
      performSearch()
      onSearch?.()
      onClose()
    }
  }

  const handleClose = () => {
    setDestinationOverlayOpen(false)
    setActiveStep('dates')
    onClose()
  }

  const canSearch = selectedDestination && dateRange.checkIn && dateRange.checkOut

  // Format occupancy for display using translation
  const occupancyText = useMemo(() => {
    const { total, rooms } = getTotalGuests(occupancy)
    return t('occupancy', { rooms, guests: total })
  }, [occupancy, t])

  const handleClearDestination = useCallback(() => {
    setInputValue('')
    setSelectedDestination(null)
    setDestinationOverlayOpen(true)
    requestAnimationFrame(() => {
      destinationInputRef.current?.focus()
    })
  }, [setInputValue, setSelectedDestination])

  const destinationPreviewText = useMemo(() => {
    if (selectedDestination) {
      return selectedDestination.type === 'popular_destination'
        ? selectedDestination.destinationLocalized
        : selectedDestination.name
    }
    return inputValue.length > 0 ? inputValue : t('destinationPlaceholder')
  }, [selectedDestination, inputValue, t])

  const openDestinationOverlay = useCallback(() => {
    lastNonDestinationStepRef.current = activeStep
    setDestinationOverlayOpen(true)
    setTimeout(() => destinationInputRef.current?.focus(), 60)
  }, [activeStep])

  const closeDestinationOverlay = useCallback(() => {
    setDestinationOverlayOpen(false)
    setActiveStep(lastNonDestinationStepRef.current)
    destinationInputRef.current?.blur()
  }, [])

  const summaryCardBaseClass =
    'rounded-xl text-start bg-card shadow-[0_1px_2px_rgba(15,23,42,0.16),0_4px_6px_rgba(15,23,42,0.16)] transition-[background-color,box-shadow] duration-200'

  const getCardActiveClass = (step: SearchStep) =>
    activeStep === step
      ? 'bg-card shadow-[0_2px_4px_rgba(15,23,42,0.2),0_5px_8px_rgba(15,23,42,0.2)]'
      : 'bg-card hover:bg-muted/25 hover:shadow-[0_2px_4px_rgba(15,23,42,0.18),0_5px_8px_rgba(15,23,42,0.18)]'

  return (
    <Dialog open={open} onOpenChange={isOpen => !isOpen && handleClose()}>
      <DialogTitle>
        <VisuallyHidden>{t('title')}</VisuallyHidden>
      </DialogTitle>
      <SlideUpDialogContent className="p-0" onOpenAutoFocus={handleOpenAutoFocus}>
        {/* Header */}
        <div className="sticky top-0 z-1100 flex justify-end px-3 pt-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="bg-muted/60 hover:bg-muted cursor-pointer rounded-full border border-transparent"
            type="button"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="min-h-0 flex-1 overflow-hidden">
          <div className="relative flex h-full min-h-0 flex-col gap-3 px-4 pt-3 pb-3">
            {/* Summary cards (always visible) */}
            <div className="flex flex-col gap-2">
              {/* WHERE */}
              <motion.div
                layoutId={`destination-card-${sharedId}`}
                className={cn(
                  summaryCardBaseClass,
                  destinationOverlayOpen ? 'bg-card' : getCardActiveClass('destination')
                )}
                transition={{
                  layout: {
                    type: 'tween',
                    ease: 'easeOut',
                    duration: 0.25,
                  },
                }}
              >
                <div
                  className="flex cursor-pointer items-start gap-3 p-3"
                  onClick={openDestinationOverlay}
                >
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl',
                      destinationOverlayOpen
                        ? 'bg-primary/10 text-primary'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    <Globe className="h-6 w-6" />
                  </div>

                  <div className="relative flex min-w-0 flex-1 flex-col">
                    <motion.span
                      layoutId={`destination-label-${sharedId}`}
                      className="text-muted-foreground text-xs font-semibold tracking-wide"
                    >
                      {t('where')}
                    </motion.span>
                    <div className="relative">
                      <div className="text-foreground w-full truncate text-start text-base font-semibold">
                        {destinationPreviewText}
                      </div>
                      {(inputValue.length > 0 || selectedDestination) && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label="Clear destination"
                          onClick={e => {
                            e.stopPropagation()
                            handleClearDestination()
                          }}
                          className="absolute inset-y-0 end-0 my-auto h-8 w-8 rounded-full"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* WHEN */}
              <motion.button
                layout
                type="button"
                onClick={() => setActiveStep('dates')}
                className={cn(summaryCardBaseClass, getCardActiveClass('dates'))}
              >
                <div className="flex items-start gap-3 p-3">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl',
                      activeStep === 'dates'
                        ? 'bg-primary/10 text-primary'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    <CalendarDays className="h-[22px] w-[22px]" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <span className="text-muted-foreground text-xs font-semibold tracking-wide">
                      {t('when')}
                    </span>
                    <span className="text-foreground text-base font-semibold">
                      {getDateRangeTextWithYear(dateRange, t('selectDates'), locale)}
                    </span>
                  </div>
                </div>
              </motion.button>

              {/* WHO */}
              <motion.button
                layout
                type="button"
                onClick={() => setActiveStep('occupancy')}
                className={cn(summaryCardBaseClass, getCardActiveClass('occupancy'))}
              >
                <div className="flex items-start gap-3 p-3">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl',
                      activeStep === 'occupancy'
                        ? 'bg-primary/10 text-primary'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    <Users className="h-[22px] w-[22px]" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <span className="text-muted-foreground text-xs font-semibold tracking-wide">
                      {t('who')}
                    </span>
                    <span className="text-foreground text-base font-semibold">{occupancyText}</span>
                  </div>
                </div>
              </motion.button>
            </div>

            {/* Active panel (only area that can scroll) */}
            <div className="bg-card border-border/70 flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border">
              <AnimatePresence mode="wait" initial={false}>
                {activeStep === 'dates' && (
                  <motion.div
                    key="panel-dates"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="min-h-0 flex-1 overflow-hidden"
                  >
                    <div
                      ref={datesPanelRef}
                      tabIndex={-1}
                      className="h-full min-h-0 overflow-auto outline-none"
                      aria-label="Dates"
                    >
                      <DatePickerContent
                        checkIn={dateRange.checkIn}
                        checkOut={dateRange.checkOut}
                        onDatesChange={handleDatesChange}
                        showTabs={true}
                        enableTouchGestures={true}
                        compact={true}
                      />
                    </div>
                  </motion.div>
                )}

                {activeStep === 'occupancy' && (
                  <motion.div
                    key="panel-occupancy"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="min-h-0 flex-1 overflow-hidden"
                  >
                    <div
                      ref={occupancyPanelRef}
                      tabIndex={-1}
                      className="h-full min-h-0 overflow-auto px-4 py-3 outline-none"
                      aria-label="Guests"
                    >
                      <OccupancyPickerContent
                        occupancy={occupancy}
                        onOccupancyChange={handleOccupancyChange}
                        maxRooms={5}
                        maxGuestsPerRoom={10}
                        maxChildAge={17}
                        variant="mobile"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Destination overlay (fullscreen, shared-element) */}
            <AnimatePresence>
              {open && destinationOverlayOpen && (
                <motion.div
                  key="destination-overlay"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="fixed inset-0 z-[1200]"
                >
                  <div className="absolute inset-0 bg-black/25" onClick={closeDestinationOverlay} />
                  <motion.div
                    layoutId={`destination-card-${sharedId}`}
                    className="bg-background absolute inset-0 flex min-h-0 flex-col"
                    transition={{
                      layout: {
                        type: 'tween',
                        ease: 'easeOut',
                        duration: 0.25,
                      },
                    }}
                  >
                    <div className="bg-background border-border/70 sticky top-0 z-10 border-b px-4 pt-4 pb-3">
                      <motion.div
                        layoutId={`destination-searchbox-${sharedId}`}
                        className="bg-muted/45 border-border/70 relative flex h-14 items-center rounded-2xl border"
                        transition={{
                          layout: {
                            type: 'tween',
                            ease: 'easeOut',
                            duration: 0.25,
                          },
                        }}
                      >
                        {/* Back button - absolutely positioned */}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label="Back"
                          onClick={closeDestinationOverlay}
                          className="absolute start-1 z-10 h-10 w-10 shrink-0 rounded-xl"
                        >
                          {isRTL ? (
                            <ChevronRight className="h-5 w-5" />
                          ) : (
                            <ChevronLeft className="h-5 w-5" />
                          )}
                        </Button>

                        {/* Input takes full width with padding for adornments */}
                        <Input
                          ref={destinationInputRef}
                          placeholder={t('destinationPlaceholder')}
                          value={inputValue}
                          onChange={e => {
                            const newValue = e.target.value
                            handleInputChange(newValue)
                            if (selectedDestination) {
                              const currentName =
                                selectedDestination.type === 'popular_destination'
                                  ? selectedDestination.destinationLocalized
                                  : selectedDestination.name
                              if (newValue !== currentName) {
                                setSelectedDestination(null)
                              }
                            }
                          }}
                          onFocus={() => {
                            if (inputValue.trim().length > 2) {
                              triggerSearch(inputValue)
                            }
                          }}
                          autoComplete="off"
                          className="h-full w-full rounded-2xl border-0 bg-transparent ps-14 pe-14 text-base font-medium focus-visible:ring-0 focus-visible:ring-offset-0"
                        />

                        {/* Clear button - absolutely positioned, conditional */}
                        {(inputValue.length > 0 || selectedDestination) && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Clear destination"
                            onClick={handleClearDestination}
                            className="absolute end-1 z-10 h-10 w-10 shrink-0 rounded-xl"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </motion.div>
                    </div>

                    <div className="min-h-0 flex-1 overflow-auto px-4 pt-3 pb-6">
                      <SearchResults
                        inputValue={inputValue}
                        options={options}
                        recentSearches={recentSearches}
                        loading={loading}
                        error={error}
                        onOptionClick={handleOptionClick}
                        onClearRecentSearches={clearRecentSearches}
                        showSectionHeaders={true}
                        popularDestinations={{
                          domestic: domesticDestinations,
                          international: internationalDestinations,
                          isLoading: isLoadingPopularDestinations,
                        }}
                        onPopularDestinationClick={handlePopularDestinationClick}
                        country={country ?? undefined}
                      />
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer with Search Button */}
        <div className="bg-background border-border/70 sticky bottom-0 z-1100 border-t p-4 pt-3">
          <Button
            variant="default"
            size="lg"
            disabled={!canSearch || isNavigationPending}
            onClick={handleSearch}
            aria-busy={isNavigationPending}
            className="w-full cursor-pointer rounded-2xl py-7 text-base font-semibold shadow-none transition-colors"
            type="button"
          >
            <Search size={20} className="me-2" />
            {t('searchCta')}
          </Button>
        </div>
      </SlideUpDialogContent>
    </Dialog>
  )
}
