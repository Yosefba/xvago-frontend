'use client'

import React, { useRef, useCallback, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { Search } from 'lucide-react'
import { useTranslations, useLocale } from 'next-intl'
import { useSearch } from '@/contexts/SearchContext'
import { useHotelSearch } from '@/components/HotelSearchBox'
import { CompactSearchButton } from './CompactSearchButton'
import { TabBar, type DropdownPositionInfo } from './TabBar'
import { DropdownPanel } from './DropdownPanel'
import { DestinationInput } from './DestinationInput'
import { useSearchWidgetA11y } from './hooks/useSearchWidgetA11y'
import { getDateRangeText, getOccupancyText } from './utils/formatters'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useIsMobile } from '@/hooks/use-mobile'
import { usePopularDestinations } from '@/hooks/usePopularDestinations'
import { SIZE_CONFIGS, CONTAINER_MAX_WIDTHS } from './constants'
import type { TabId, WidgetSize } from './types'
import type { SearchOption } from '@/types/search'
import type { Destination } from '@/lib/api/destinations'
import { getDirection } from '@/i18n/shared'

const SearchResults = dynamic(() =>
  import('@/components/HotelSearchBox/SearchResults').then(mod => mod.SearchResults)
)
const DatePickerContent = dynamic(() =>
  import('@/components/HotelSearchBox/DatePickerContent').then(mod => mod.DatePickerContent)
)
const OccupancyPickerContent = dynamic(() =>
  import('@/components/HotelSearchBox/OccupancyPickerContent').then(
    mod => mod.OccupancyPickerContent
  )
)
const FullScreenSearchDialog = dynamic(() =>
  import('./FullScreenSearchDialog').then(mod => mod.FullScreenSearchDialog)
)

interface SearchPreviewWidgetProps {
  size?: WidgetSize
}

export function SearchPreviewWidget({ size = 'large' }: SearchPreviewWidgetProps) {
  const t = useTranslations('searchWidget')
  const locale = useLocale()
  const isRTL = getDirection(locale) === 'rtl'
  const isMobile = useIsMobile()
  const [dropdownPosition, setDropdownPosition] = React.useState<DropdownPositionInfo | null>(null)
  const [isDestinationFocused, setIsDestinationFocused] = React.useState(false)
  const anchorRef = useRef<HTMLDivElement>(null)
  const destinationInputRef = useRef<HTMLInputElement>(null)

  const {
    selectedDestination,
    performSearch,
    isNavigationPending,
    dateRange,
    setDateRange,
    occupancy,
    setOccupancy,
    setSelectedDestination,
    // Widget UI state from context
    searchWidgetTab: activeTab,
    setSearchWidgetTab: setActiveTab,
    searchDialogOpen: fullScreenDialogOpen,
    setSearchDialogOpen: setFullScreenDialogOpen,
  } = useSearch()

  const {
    inputValue,
    setInputValue,
    handleInputChange: handleSearchInputChange,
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
  const selectedDestinationDisplayName = selectedDestination
    ? selectedDestination.type === 'popular_destination'
      ? selectedDestination.destinationLocalized
      : selectedDestination.name
    : ''

  // Handle search
  const handleSearch = useCallback(() => {
    if (selectedDestination && !isNavigationPending) {
      performSearch()
    }
  }, [isNavigationPending, selectedDestination, performSearch])

  // Accessibility hook for keyboard navigation
  const { handleKeyDown, getTabProps, getPanelProps, setTabRef } = useSearchWidgetA11y({
    activeTab,
    setActiveTab,
    onSearch: handleSearch,
    searchDisabled: !selectedDestination,
    isRTL,
  })

  // Sync input value with selected destination
  useEffect(() => {
    if (selectedDestination) {
      setInputValue(selectedDestinationDisplayName)
    }
  }, [selectedDestination, selectedDestinationDisplayName, setInputValue])

  // Click away handler for desktop
  useEffect(() => {
    if (isMobile || activeTab === null) return

    const handleClickAway = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (
        anchorRef.current &&
        !anchorRef.current.contains(target) &&
        !document.querySelector('[data-portal-dropdown]')?.contains(target) &&
        !target.closest('[data-search-widget-nested-portal]')
      ) {
        setActiveTab(null)
      }
    }

    document.addEventListener('mousedown', handleClickAway)
    return () => document.removeEventListener('mousedown', handleClickAway)
  }, [isMobile, activeTab, setActiveTab])

  // Handle option selection from search results
  const handleOptionClick = useCallback(
    (option: SearchOption) => {
      saveToRecentSearches(option)
      setSelectedDestination(option)
      const displayName =
        option.type === 'popular_destination' ? option.destinationLocalized : option.name
      setInputValue(displayName)
      setActiveTab(null)
    },
    [saveToRecentSearches, setSelectedDestination, setInputValue, setActiveTab]
  )

  // Handle popular destination card click - select and switch to dates tab
  const handlePopularDestinationClick = useCallback(
    (destination: Destination) => {
      const option: SearchOption = {
        type: 'popular_destination',
        ...destination,
      }
      setSelectedDestination(option)
      setInputValue(destination.destinationLocalized)
      // Auto-switch to dates tab
      setActiveTab(1)
    },
    [setSelectedDestination, setInputValue, setActiveTab]
  )

  // Handle input changes
  const handleInputChange = useCallback(
    (value: string) => {
      handleSearchInputChange(value)
      // Clear selected destination when user starts typing something different
      if (selectedDestination) {
        const currentName =
          selectedDestination.type === 'popular_destination'
            ? selectedDestination.destinationLocalized
            : selectedDestination.name
        if (value !== currentName) {
          setSelectedDestination(null)
        }
      }
      // Open dropdown if not already open
      if (activeTab !== 0) {
        setActiveTab(0)
      }
    },
    [handleSearchInputChange, selectedDestination, setSelectedDestination, activeTab, setActiveTab]
  )

  // Handle input focus
  const handleInputFocus = useCallback(() => {
    setIsDestinationFocused(true)
    if (activeTab !== 0) {
      setActiveTab(0)
    }
    // Trigger query if there's already text
    if (inputValue.trim().length > 2) {
      triggerSearch(inputValue)
    }
  }, [activeTab, setActiveTab, inputValue, triggerSearch])

  const handleInputBlur = useCallback(() => {
    setIsDestinationFocused(false)
  }, [])

  const handleClearDestination = useCallback(() => {
    setInputValue('')
    setSelectedDestination(null)
    if (activeTab !== 0) {
      setActiveTab(0)
    }
    requestAnimationFrame(() => {
      destinationInputRef.current?.focus()
    })
  }, [activeTab, setActiveTab, setInputValue, setSelectedDestination])

  // Handle tab click - toggle active tab
  const handleTabClick = useCallback(
    (index: TabId) => {
      setActiveTab(activeTab === index ? null : index)
    },
    [activeTab, setActiveTab]
  )

  // Mobile compact variant - render compact button with full screen dialog
  if (size === 'mobile-compact') {
    return (
      <div className="max-w-screen-sm px-2">
        <CompactSearchButton onClick={() => setFullScreenDialogOpen(true)} />
        <FullScreenSearchDialog
          open={fullScreenDialogOpen}
          onClose={() => setFullScreenDialogOpen(false)}
        />
      </div>
    )
  }

  const config = SIZE_CONFIGS[size]

  return (
    <div className={cn('flex', CONTAINER_MAX_WIDTHS[size])}>
      <div className="relative w-full" ref={anchorRef}>
        <TabBar
          activeTab={activeTab}
          config={config}
          onTabClick={handleTabClick}
          onPositionChange={setDropdownPosition}
          getTabProps={getTabProps}
          setTabRef={setTabRef}
          handleKeyDown={handleKeyDown}
          isRTL={isRTL}
          tabCaptions={[t('tabs.whereTo'), t('tabs.when'), t('tabs.roomsGuests')]}
          ariaLabel={t('ariaLabels.searchOptions')}
          destinationInput={
            <DestinationInput
              inputRef={destinationInputRef}
              value={inputValue}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
              isActive={activeTab === 0}
              config={config}
              placeholder={config.showCaptions ? t('searchDestinations') : t('destination')}
              ariaLabel={t('ariaLabels.searchDestination')}
            />
          }
          destinationValue={inputValue}
          isDestinationFocused={isDestinationFocused}
          onDestinationClear={handleClearDestination}
          dateRangeText={getDateRangeText(dateRange, size, t('selectDates'), t('dates'), locale)}
          occupancyText={getOccupancyText(occupancy, size, {
            room: (count: number) => t('room', { count }),
            guest: (count: number) => t('guest', { count }),
            roomsAbbr: t('roomsAbbr'),
            guestsAbbr: t('guestsAbbr'),
          })}
          searchButton={
            <Button
              onClick={e => {
                e.stopPropagation()
                handleSearch()
              }}
              disabled={!selectedDestination || isNavigationPending}
              aria-busy={isNavigationPending}
              size="icon"
              aria-label={t('ariaLabels.searchHotels')}
              className={cn(
                'from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70',
                'disabled:bg-muted disabled:text-muted-foreground',
                'shrink-0 cursor-pointer rounded-full bg-linear-to-br'
              )}
              style={{
                width: `${config.searchButtonSize}px`,
                height: `${config.searchButtonSize}px`,
              }}
            >
              <Search size={config.searchButtonSize * 0.42} aria-hidden="true" />
            </Button>
          }
        />

        {/* Desktop Dropdown Panel */}
        {!isMobile && dropdownPosition && (
          <DropdownPanel
            activeTab={activeTab}
            position={{ top: dropdownPosition.top, left: dropdownPosition.left }}
            dropdownOffset={dropdownPosition.dropdownOffset}
            anchorWidth={dropdownPosition.anchorWidth}
            isRTL={dropdownPosition.isRTL}
          >
            {/* Destination Panel */}
            <div {...getPanelProps(0)} className={activeTab === 0 ? 'block' : 'hidden'}>
              <SearchResults
                inputValue={inputValue}
                options={options}
                recentSearches={recentSearches}
                loading={loading}
                error={error}
                onOptionClick={handleOptionClick}
                onClearRecentSearches={clearRecentSearches}
                showSectionHeaders
                popularDestinations={{
                  domestic: domesticDestinations,
                  international: internationalDestinations,
                  isLoading: isLoadingPopularDestinations,
                }}
                onPopularDestinationClick={handlePopularDestinationClick}
                country={country ?? undefined}
              />
            </div>

            {/* Dates Panel */}
            <div {...getPanelProps(1)} className={activeTab === 1 ? 'block' : 'hidden'}>
              <DatePickerContent
                checkIn={dateRange.checkIn}
                checkOut={dateRange.checkOut}
                onDatesChange={(checkIn, checkOut) => setDateRange({ checkIn, checkOut })}
                showTabs
                enableTouchGestures={false}
                compact={false}
              />
            </div>

            {/* Guests Panel */}
            <div {...getPanelProps(2)} className={activeTab === 2 ? 'block' : 'hidden'}>
              <OccupancyPickerContent
                occupancy={occupancy}
                onOccupancyChange={setOccupancy}
                maxRooms={5}
                maxGuestsPerRoom={10}
                maxChildAge={17}
                variant="desktop"
              />
            </div>
          </DropdownPanel>
        )}
      </div>
    </div>
  )
}
