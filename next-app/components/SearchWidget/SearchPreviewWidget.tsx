'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { MapPin, Calendar, Users, Search } from 'lucide-react';
import { useSearch } from '../../contexts/SearchContext';
import { MobileDatePickerDrawer, MobileOccupancyPickerDrawer, useHotelSearch, SearchResults } from '../HotelSearchBox';
import { DatePickerContent } from '../HotelSearchBox/DatePickerContent';
import { OccupancyPickerContent } from '../HotelSearchBox/OccupancyPickerContent';
import { format } from 'date-fns';
import { CompactSearchButton } from './CompactSearchButton';
import { FullScreenSearchDialog } from './FullScreenSearchDialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useMediaQuery } from '@/hooks/useMediaQuery';

interface SearchPreviewWidgetProps {
  size?: 'large' | 'medium' | 'compact' | 'mobile-compact';
}

export const SearchPreviewWidget: React.FC<SearchPreviewWidgetProps> = ({ size = 'large' }) => {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const { selectedDestination, performSearch, dateRange, setDateRange, occupancy, setOccupancy, setSelectedDestination } = useSearch();

  const [activeTab, setActiveTab] = useState<number | null>(null);
  const [pillStyle, setPillStyle] = useState<React.CSSProperties>({});
  const [dropdownOffset, setDropdownOffset] = useState<number>(0);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 0 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerType, setDrawerType] = useState<'date' | 'occupancy' | null>(null);
  const [fullScreenDialogOpen, setFullScreenDialogOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | HTMLDivElement | null)[]>([]);
  const anchorRef = useRef<HTMLDivElement>(null);
  const destinationInputRef = useRef<HTMLInputElement>(null);

  // Hotel search functionality
  const { inputValue, setInputValue, options, loading, error, recentSearches, saveToRecentSearches, clearRecentSearches } =
    useHotelSearch();

  const tabs = [
    { id: 0, label: 'Destination', icon: MapPin, caption: 'Where to?' },
    { id: 1, label: 'Dates', icon: Calendar, caption: 'Check in - Check out' },
    { id: 2, label: 'Guests', icon: Users, caption: 'Rooms & Guests' },
  ];

  // Sync input value with selected destination only when destination changes
  useEffect(() => {
    if (selectedDestination) {
      setInputValue(selectedDestination.name);
    }
  }, [selectedDestination, setInputValue]);

  // Update pill position and dropdown offset when active tab changes
  useEffect(() => {
    if (activeTab !== null && tabRefs.current[activeTab]) {
      const tab = tabRefs.current[activeTab];
      if (tab && anchorRef.current && containerRef.current) {
        const tabRect = tab.getBoundingClientRect();
        const anchorRect = anchorRef.current.getBoundingClientRect();
        const containerRect = containerRef.current.getBoundingClientRect();
        const offset = tabRect.left - anchorRect.left + tabRect.width / 2;

        setPillStyle({
          width: tab.offsetWidth,
          transform: `translateX(${tab.offsetLeft}px)`,
          opacity: 1,
        });
        setDropdownOffset(offset);
        setDropdownPosition({
          top: containerRect.bottom + 8,
          left: containerRect.left + containerRect.width / 2,
          width: containerRect.width,
        });
      }
    } else {
      setPillStyle(prev => ({ ...prev, opacity: 0 }));
    }
  }, [activeTab]);

  // Handle option selection from search results
  const handleOptionClick = useCallback(
    (option: any) => {
      // Save to recent searches
      saveToRecentSearches(option);

      // Update selected destination in context
      setSelectedDestination(option);

      // Update input to show selected destination name
      setInputValue(option.name);

      // Close dropdown
      setActiveTab(null);
    },
    [setSelectedDestination, setInputValue, saveToRecentSearches],
  );

  // Handle date change
  const handleDatesChange = useCallback(
    (checkIn: Date | null, checkOut: Date | null) => {
      setDateRange({ checkIn, checkOut });
    },
    [setDateRange],
  );

  // Handle occupancy change
  const handleOccupancyChange = useCallback(
    (newOccupancy: typeof occupancy) => {
      setOccupancy(newOccupancy);
    },
    [setOccupancy],
  );

  // ClickAway handler for desktop
  useEffect(() => {
    if (isMobile || activeTab === null) return;

    const handleClickAway = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        !document.querySelector('[data-portal-dropdown]')?.contains(target) &&
        !target.closest('[data-search-widget-nested-portal]')
      ) {
        setActiveTab(null);
      }
    };

    document.addEventListener('mousedown', handleClickAway);
    return () => document.removeEventListener('mousedown', handleClickAway);
  }, [isMobile, activeTab]);

  // Mobile compact variant - render compact button with full screen dialog
  if (size === 'mobile-compact') {
    return (
      <div className="max-w-screen-sm px-2">
        <CompactSearchButton onClick={() => setFullScreenDialogOpen(true)} />
        <FullScreenSearchDialog open={fullScreenDialogOpen} onClose={() => setFullScreenDialogOpen(false)} />
      </div>
    );
  }

  // Size-dependent configurations
  const sizeConfig = {
    large: {
      height: 60,
      showIcons: true,
      showCaptions: true,
      fontSize: '0.9rem',
      captionFontSize: '0.65rem',
      iconSize: 16,
      padding: 2,
      borderRadius: 6,
      containerMaxWidth: { xs: 'md', sm: 'lg' },
      searchButtonSize: 48,
    },
    medium: {
      height: 60,
      showIcons: false,
      showCaptions: true,
      fontSize: '0.85rem',
      captionFontSize: '0.8rem',
      iconSize: 14,
      padding: 2,
      borderRadius: 8,
      containerMaxWidth: { xs: 'sm', sm: 'md' },
      searchButtonSize: 40,
    },
    compact: {
      height: 40,
      showIcons: false,
      showCaptions: false,
      fontSize: '0.8rem',
      captionFontSize: '0.6rem',
      iconSize: 14,
      padding: 1,
      borderRadius: 2.5,
      containerMaxWidth: 'sm',
      searchButtonSize: 36,
    },
  };

  const config = sizeConfig[size];

  // Format date range for display
  const getDateRangeText = () => {
    if (!dateRange.checkIn || !dateRange.checkOut) {
      return size === 'compact' ? 'Dates' : 'Select dates';
    }
    if (size === 'compact') {
      return `${format(dateRange.checkIn, 'MM/dd')} - ${format(dateRange.checkOut, 'MM/dd')}`;
    }
    return `${format(dateRange.checkIn, 'MMM d')} - ${format(dateRange.checkOut, 'MMM d')}`;
  };

  // Format occupancy for display
  const getOccupancyText = () => {
    const totalAdults = occupancy.reduce((sum, room) => sum + room.adults, 0);
    const totalChildren = occupancy.reduce((sum, room) => sum + room.children.length, 0);
    const totalGuests = totalAdults + totalChildren;

    if (size === 'compact') {
      return `${occupancy.length}R, ${totalGuests}G`;
    }

    const roomText = occupancy.length === 1 ? 'room' : 'rooms';
    const guestText = totalGuests === 1 ? 'guest' : 'guests';
    return `${occupancy.length} ${roomText}, ${totalGuests} ${guestText}`;
  };

  // Handle tab click
  const handleTabClick = (index: number) => {
    if (isMobile) {
      // On mobile, open the appropriate drawer
      if (index === 1) {
        setDrawerType('date');
        setDrawerOpen(true);
      } else if (index === 2) {
        setDrawerType('occupancy');
        setDrawerOpen(true);
      } else {
        setActiveTab(activeTab === index ? null : index);
      }
    } else {
      // On desktop, toggle the panel
      setActiveTab(activeTab === index ? null : index);
    }
  };

  // Handle search button click
  const handleSearch = () => {
    if (selectedDestination) {
      performSearch();
    }
  };

  const containerMaxWidth =
    size === 'large' ? 'max-w-screen-md sm:max-w-screen-lg' : size === 'medium' ? 'max-w-screen-sm sm:max-w-screen-md' : 'max-w-screen-sm';
  const dropdownWidth = activeTab === 1 ? 'min(760px, calc(100vw - 32px))' : 'min(520px, calc(100vw - 32px))';
  const dropdownMinWidth = activeTab === 1 ? 'min(560px, calc(100vw - 64px))' : 'min(360px, calc(100vw - 64px))';

  return (
    <div className={cn('flex', containerMaxWidth)}>
      <div className="relative w-full" ref={containerRef}>
        {/* Tab Navigation */}
        <div
          ref={anchorRef}
          className={cn(
            'overflow-hidden rounded-full border p-0 transition-all duration-300',
            activeTab !== null ? 'bg-muted shadow-none' : 'bg-card shadow-md',
          )}
        >
          <div className="relative flex gap-0">
            {/* Animated Pill Background */}
            <div
              className="dark:bg-card/90 bg-card/90 absolute shadow-[0_4px_12px_rgba(0,0,0,0.1),0_2px_4px_rgba(0,0,0,0.08)] transition-all duration-300 ease-in-out"
              style={{
                height: `${config.height}px`,
                borderRadius: `${config.borderRadius * 4}px`,
                ...pillStyle,
              }}
            />

            {/* Tab Buttons */}
            {tabs.map((tab, index) => {
              const Icon = tab.icon;
              const isActive = activeTab === index;

              // For destination tab, show input box
              if (index === 0) {
                return (
                  <div
                    key={tab.id}
                    ref={el => {
                      tabRefs.current[index] = el;
                    }}
                    onClick={() => {
                      if (!isActive) {
                        handleTabClick(index);
                      }
                      // Focus the input when clicking the box
                      setTimeout(() => {
                        destinationInputRef.current?.focus();
                      }, 0);
                    }}
                    className={cn(
                      'text-foreground relative z-10 flex flex-1 cursor-pointer transition-colors duration-300',
                      config.showCaptions ? 'flex-col items-start justify-center' : 'flex-row items-center justify-center',
                      !isActive && 'hover:bg-accent',
                    )}
                    style={{
                      height: `${config.height}px`,
                      borderRadius: `${(config.borderRadius - 1) * 4}px`,
                      paddingLeft: `${config.padding * 8}px`,
                    }}
                  >
                    {config.showCaptions && (
                      <div className="font-semibold" style={{ fontSize: config.captionFontSize }}>
                        {tab.caption}
                      </div>
                    )}
                    <div className="flex w-full items-center gap-3">
                      {config.showIcons && <Icon size={config.iconSize} />}
                      <input
                        ref={destinationInputRef}
                        placeholder={config.showCaptions ? 'Search destinations...' : 'Destination'}
                        value={inputValue}
                        onChange={e => {
                          const newValue = e.target.value;
                          setInputValue(newValue);
                          // Clear selected destination when user starts typing something different
                          if (selectedDestination && newValue !== selectedDestination.name) {
                            setSelectedDestination(null);
                          }
                          // Open dropdown if not already open
                          if (activeTab !== 0) {
                            setActiveTab(0);
                          }
                        }}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            // Prevent accidental form submissions triggering search
                            e.preventDefault();
                          }
                        }}
                        onFocus={() => {
                          // Open dropdown when focused
                          if (activeTab !== 0) {
                            setActiveTab(0);
                          }
                        }}
                        className="flex-1 cursor-pointer border-none bg-transparent p-0 font-semibold outline-none placeholder:opacity-70"
                        style={{ fontSize: config.fontSize }}
                      />
                    </div>
                  </div>
                );
              }

              // For other tabs, show button with value
              let displayText = tab.label;
              if (index === 1) {
                displayText = getDateRangeText();
              } else if (index === 2) {
                displayText = getOccupancyText();
              }

              return (
                <div
                  key={tab.id}
                  ref={el => {
                    tabRefs.current[index] = el;
                  }}
                  onClick={() => handleTabClick(index)}
                  className={cn(
                    'text-foreground relative z-10 flex flex-1 cursor-pointer flex-row items-center justify-between gap-4 px-4 font-semibold transition-colors duration-300',
                    !isActive && 'hover:bg-accent',
                  )}
                  style={{
                    height: `${config.height}px`,
                    borderRadius: `${(config.borderRadius - 1) * 4}px`,
                    fontSize: config.fontSize,
                  }}
                >
                  <div
                    className={cn(
                      'flex flex-1',
                      config.showCaptions ? 'flex-col items-start justify-center' : 'flex-row items-center justify-center',
                    )}
                    style={{ gap: config.showCaptions ? 0 : '0.75rem' }}
                  >
                    {config.showCaptions && (
                      <div className="font-semibold" style={{ fontSize: config.captionFontSize }}>
                        {tab.caption}
                      </div>
                    )}
                    <div className="flex items-center gap-3">
                      {config.showIcons && <Icon size={config.iconSize} />}
                      <div>{displayText}</div>
                    </div>
                  </div>

                  {/* Search Button inside last tab */}
                  {index === 2 && (
                    <Button
                      onClick={e => {
                        e.stopPropagation();
                        handleSearch();
                      }}
                      disabled={!selectedDestination}
                      size="icon"
                      className={cn(
                        'from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 disabled:bg-muted disabled:text-muted-foreground shrink-0 cursor-pointer rounded-full bg-linear-to-br',
                      )}
                      style={{
                        width: `${config.searchButtonSize}px`,
                        height: `${config.searchButtonSize}px`,
                      }}
                    >
                      <Search size={config.searchButtonSize * 0.42} />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating Dropdown Panel */}
        {activeTab !== null &&
          !isMobile &&
          createPortal(
            <div
              data-portal-dropdown
              className="fixed z-2400 max-w-[calc(100vw-24px)] transition-[transform,width] duration-350 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
              style={{
                top: `${dropdownPosition.top}px`,
                left: `${dropdownPosition.left}px`,
                transform: `translateX(calc(-50% + ${dropdownOffset}px - ${
                  anchorRef.current?.offsetWidth ? anchorRef.current.offsetWidth / 2 : 0
                }px))`,
                width: dropdownWidth,
                minWidth: dropdownMinWidth,
              }}
            >
              <div className="bg-card border-border rounded-3xl border p-4 shadow-2xl shadow-black/10">
                <div className="relative *:transition-opacity *:duration-200 *:ease-in-out">
                  {/* Destination Panel */}
                  <div className={activeTab === 0 ? 'block' : 'hidden'}>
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

                  {/* Dates Panel */}
                  <div className={activeTab === 1 ? 'block' : 'hidden'}>
                    <DatePickerContent
                      checkIn={dateRange.checkIn}
                      checkOut={dateRange.checkOut}
                      onDatesChange={handleDatesChange}
                      showTabs={true}
                      enableTouchGestures={false}
                      compact={false}
                    />
                  </div>

                  {/* Guests Panel */}
                  <div className={activeTab === 2 ? 'block' : 'hidden'}>
                    <OccupancyPickerContent
                      occupancy={occupancy}
                      onOccupancyChange={handleOccupancyChange}
                      maxRooms={5}
                      maxGuestsPerRoom={10}
                      maxChildAge={17}
                      variant="desktop"
                    />
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )}

        {/* Mobile Drawers */}
        {isMobile && (
          <>
            <MobileDatePickerDrawer open={drawerOpen && drawerType === 'date'} onOpenChange={setDrawerOpen} />
            <MobileOccupancyPickerDrawer
              open={drawerOpen && drawerType === 'occupancy'}
              onOpenChange={setDrawerOpen}
              maxRooms={5}
              maxGuestsPerRoom={10}
              maxChildAge={17}
            />
          </>
        )}
      </div>
    </div>
  );
};
