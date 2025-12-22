'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { Dialog, DialogOverlay, DialogPortal } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { X, MapPin, Calendar, Users, Search } from 'lucide-react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import { useSearch } from '../../contexts/SearchContext'
import { useHotelSearch, SearchResults } from '../HotelSearchBox'
import { DatePickerContent } from '../HotelSearchBox/DatePickerContent'
import { OccupancyPickerContent } from '../HotelSearchBox/OccupancyPickerContent'
import { AnimatePresence, motion } from 'framer-motion'
import { SearchOption } from '@/types/search'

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
    <DialogOverlay className="bg-black/50" />
    <DialogPrimitive.Content
      className={cn(
        'bg-background fixed inset-0 z-50 flex flex-col',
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
  const {
    selectedDestination,
    dateRange,
    setDateRange,
    occupancy,
    setOccupancy,
    setSelectedDestination,
    performSearch,
  } = useSearch()

  const [activeStep, setActiveStep] = useState<SearchStep>('destination')
  const destinationInputRef = React.useRef<HTMLInputElement>(null)

  // Hotel search functionality
  const {
    inputValue,
    setInputValue,
    options,
    loading,
    error,
    recentSearches,
    saveToRecentSearches,
    clearRecentSearches,
  } = useHotelSearch()

  // Sync input value with selected destination
  useEffect(() => {
    if (selectedDestination) {
      setInputValue(selectedDestination.name)
    }
  }, [selectedDestination, setInputValue])

  // Auto-focus destination input when dialog opens
  useEffect(() => {
    if (open && activeStep === 'destination') {
      setTimeout(() => {
        destinationInputRef.current?.focus()
      }, 100)
    }
  }, [open, activeStep])

  // Handle option selection from search results
  const handleOptionClick = useCallback(
    (option: SearchOption) => {
      saveToRecentSearches(option)
      setSelectedDestination(option)
      setInputValue(option.name)
      // Move to next step
      setActiveStep('dates')
    },
    [setSelectedDestination, setInputValue, saveToRecentSearches]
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
    if (selectedDestination && dateRange.checkIn && dateRange.checkOut) {
      performSearch({ useCSR: true })
      onSearch?.()
      onClose()
    }
  }

  const handleClose = () => {
    setActiveStep('destination')
    onClose()
  }

  const canSearch = selectedDestination && dateRange.checkIn && dateRange.checkOut

  // Format date range for display
  const getDateRangeText = () => {
    if (!dateRange.checkIn || !dateRange.checkOut) {
      return 'Select dates'
    }
    return `${format(dateRange.checkIn, 'MMM d')} - ${format(dateRange.checkOut, 'MMM d, yyyy')}`
  }

  // Format occupancy for display
  const getOccupancyText = () => {
    const totalAdults = occupancy.reduce((sum, room) => sum + room.adults, 0)
    const totalChildren = occupancy.reduce((sum, room) => sum + room.children.length, 0)
    const totalGuests = totalAdults + totalChildren

    return t('occupancy', { rooms: occupancy.length, guests: totalGuests })
  }

  return (
    <Dialog open={open} onOpenChange={isOpen => !isOpen && handleClose()}>
      <SlideUpDialogContent className="p-0">
        {/* Header */}
        <div className="sticky top-0 z-1100 border-b">
          <div className="flex items-center justify-between p-4 px-6">
            <h2 className="text-xl font-semibold">{t('title')}</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="cursor-pointer rounded-full border shadow-md"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto pb-4">
          <div className="flex flex-col gap-2 px-4 pt-6">
            <motion.div
              layout
              onClick={() => {
                setActiveStep('destination')
                setTimeout(() => destinationInputRef.current?.focus(), 100)
              }}
              className={cn(
                'bg-card/60 rounded-2xl border backdrop-blur-sm transition-all duration-200',
                activeStep === 'destination'
                  ? 'border-primary shadow-primary/10 ring-primary/20 shadow-lg ring-1'
                  : 'border-border hover:border-primary/50'
              )}
            >
              <div className="flex items-start gap-3 p-4">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl',
                    activeStep === 'destination'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  <MapPin size={20} />
                </div>
                <div className="flex flex-1 flex-col">
                  <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    {t('where')}
                  </span>
                  <span className="text-foreground text-base font-semibold">
                    {inputValue || t('destinationPlaceholder')}
                  </span>
                </div>
              </div>
              <AnimatePresence initial={false}>
                {activeStep === 'destination' && (
                  <motion.div
                    key="destination"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="border-t"
                  >
                    <div className="max-h-[320px] overflow-auto px-4 pt-2 pb-4">
                      <Input
                        ref={destinationInputRef}
                        placeholder={t('destinationPlaceholder')}
                        value={inputValue}
                        onChange={e => {
                          const newValue = e.target.value
                          setInputValue(newValue)
                          if (selectedDestination && newValue !== selectedDestination.name) {
                            setSelectedDestination(null)
                          }
                          setActiveStep('destination')
                        }}
                        onFocus={() => setActiveStep('destination')}
                        className="h-10 border-0 bg-transparent p-0 text-base font-medium focus-visible:ring-0 focus-visible:ring-offset-0"
                      />
                      <div className="pt-4">
                        <SearchResults
                          inputValue={inputValue}
                          options={options}
                          recentSearches={recentSearches}
                          loading={loading}
                          error={error}
                          onOptionClick={handleOptionClick}
                          onClearRecentSearches={clearRecentSearches}
                          showSectionHeaders={true}
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div
              layout
              onClick={() => setActiveStep('dates')}
              className={cn(
                'bg-card/60 rounded-2xl border backdrop-blur-sm transition-all duration-200',
                activeStep === 'dates'
                  ? 'border-primary shadow-primary/10 ring-primary/20 shadow-lg ring-1'
                  : 'border-border hover:border-primary/50'
              )}
            >
              <div className="flex items-start gap-3 p-4">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl',
                    activeStep === 'dates'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  <Calendar size={20} />
                </div>
                <div className="flex flex-1 flex-col">
                  <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    {t('when')}
                  </span>
                  <span className="text-foreground text-base font-semibold">
                    {getDateRangeText()}
                  </span>
                </div>
              </div>
              <AnimatePresence initial={false}>
                {activeStep === 'dates' && (
                  <motion.div
                    key="dates"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="border-t"
                  >
                    <div className="max-h-[320px] overflow-hidden">
                      <DatePickerContent
                        checkIn={dateRange.checkIn}
                        checkOut={dateRange.checkOut}
                        onDatesChange={handleDatesChange}
                        showTabs={true}
                        enableTouchGestures={true}
                        compact={true}
                      />
                      {dateRange.checkIn && dateRange.checkOut && (
                        <Button
                          variant="outline"
                          onClick={() => setActiveStep('occupancy')}
                          className="mt-4 w-full rounded-lg py-5 font-semibold"
                        >
                          {t('continueGuests')}
                        </Button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div
              layout
              onClick={() => setActiveStep('occupancy')}
              className={cn(
                'bg-card/60 rounded-2xl border backdrop-blur-sm transition-all duration-200',
                activeStep === 'occupancy'
                  ? 'border-primary shadow-primary/10 ring-primary/20 shadow-lg ring-1'
                  : 'border-border hover:border-primary/50'
              )}
            >
              <div className="flex items-start gap-3 p-4">
                <div
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded-xl',
                    activeStep === 'occupancy'
                      ? 'bg-primary/10 text-primary'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  <Users size={20} />
                </div>
                <div className="flex flex-1 flex-col">
                  <span className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    {t('who')}
                  </span>
                  <span className="text-foreground text-base font-semibold">
                    {getOccupancyText()}
                  </span>
                </div>
              </div>
              <AnimatePresence initial={false}>
                {activeStep === 'occupancy' && (
                  <motion.div
                    key="occupancy"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="border-t"
                  >
                    <div className="max-h-[320px] overflow-auto px-4 pt-3 pb-4">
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
            </motion.div>
          </div>
        </div>

        {/* Footer with Search Button */}
        <div className="bg-background sticky bottom-0 z-1100 border-t p-4 pt-3">
          <Button
            variant="default"
            size="lg"
            disabled={!canSearch}
            onClick={handleSearch}
            className="hover:shadow-primary/30 w-full cursor-pointer py-7 text-base font-semibold shadow-none transition-shadow hover:shadow-lg"
          >
            <Search size={20} className="mr-2" />
            {t('searchCta')}
          </Button>
        </div>
      </SlideUpDialogContent>
    </Dialog>
  )
}
