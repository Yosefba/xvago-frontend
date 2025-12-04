import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Box, Paper, useTheme, useMediaQuery, Container, Button, ClickAwayListener, IconButton, InputBase } from '@mui/material';
import { MapPin, Calendar, Users, Search } from 'lucide-react';
import { useSearch } from '../../context/SearchContext';
import { MobileDatePickerDrawer, MobileOccupancyPickerDrawer, useHotelSearch, SearchResults } from '../HotelSearchBox';
import { DatePickerContent } from '../HotelSearchBox/DatePickerContent';
import { OccupancyPickerContent } from '../HotelSearchBox/OccupancyPickerContent';
import { format } from 'date-fns';
import { CompactSearchButton } from './CompactSearchButton';
import { FullScreenSearchDialog } from './FullScreenSearchDialog';

interface SearchPreviewWidgetProps {
  size?: 'large' | 'medium' | 'compact' | 'mobile-compact';
}

export const SearchPreviewWidget: React.FC<SearchPreviewWidgetProps> = ({ size = 'large' }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { selectedDestination, performSearch, dateRange, setDateRange, occupancy, setOccupancy, setSelectedDestination } = useSearch();

  const [activeTab, setActiveTab] = useState<number | null>(null);
  const [pillStyle, setPillStyle] = useState<React.CSSProperties>({});
  const [dropdownOffset, setDropdownOffset] = useState<number>(0);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 0 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerType, setDrawerType] = useState<'date' | 'occupancy' | null>(null);
  const [fullScreenDialogOpen, setFullScreenDialogOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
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

  // Handle click away for desktop
  const handleClickAway = useCallback(() => {
    if (!isMobile) {
      setActiveTab(null);
    }
  }, [isMobile]);

  // Mobile compact variant - render compact button with full screen dialog
  if (size === 'mobile-compact') {
    return (
      <Container sx={{ maxWidth: 'sm', px: 2 }}>
        <CompactSearchButton onClick={() => setFullScreenDialogOpen(true)} />
        <FullScreenSearchDialog open={fullScreenDialogOpen} onClose={() => setFullScreenDialogOpen(false)} />
      </Container>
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

  return (
    <Container
      sx={{
        maxWidth: config.containerMaxWidth,
        display: 'flex',
        pb: 4,
        gap: 2,
      }}
    >
      <ClickAwayListener onClickAway={handleClickAway}>
        <Box sx={{ width: '100%', position: 'relative' }} ref={containerRef}>
          {/* Tab Navigation */}
          <Paper
            elevation={0}
            ref={anchorRef}
            sx={{
              p: 0,
              border: '1px solid',
              borderColor: 'grey.300',
              borderRadius: config.borderRadius,
              backgroundColor: activeTab !== null ? 'background.default' : 'background.paper',
              boxShadow: activeTab !== null ? 0 : 2,
              transition: 'background-color 300ms, box-shadow 300ms',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ position: 'relative', display: 'flex', gap: 0 }}>
              {/* Animated Pill Background */}
              <Box
                sx={{
                  position: 'absolute',
                  height: config.height,
                  background: 'rgba(255, 255, 255, 0.9)',
                  borderRadius: config.borderRadius,
                  transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.08)',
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
                    <Box
                      key={tab.id}
                      ref={el => {
                        tabRefs.current[index] = el as any;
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
                      sx={{
                        position: 'relative',
                        zIndex: 10,
                        flex: 1,
                        height: config.height,
                        borderRadius: config.borderRadius - 1,
                        display: 'flex',
                        flexDirection: config.showCaptions ? 'column' : 'row',
                        justifyContent: 'center',
                        alignItems: config.showCaptions ? 'flex-start' : 'center',
                        paddingLeft: config.padding,
                        gap: 0,
                        cursor: 'pointer',
                        color: 'text.primary',
                        transition: 'background-color 300ms',
                        '&:hover': {
                          backgroundColor: t => (isActive ? 'transparent' : t.palette.action.hover),
                        },
                      }}
                    >
                      {config.showCaptions && (
                        <Box
                          sx={{
                            fontSize: config.captionFontSize,
                            fontWeight: 600,
                          }}
                        >
                          {tab.caption}
                        </Box>
                      )}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, width: '100%' }}>
                        {config.showIcons && <Icon size={config.iconSize} />}
                        <InputBase
                          inputRef={destinationInputRef}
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
                          onFocus={() => {
                            // Open dropdown when focused
                            if (activeTab !== 0) {
                              setActiveTab(0);
                            }
                          }}
                          sx={{
                            flex: 1,
                            fontSize: config.fontSize,
                            fontWeight: 600,
                            color: 'inherit',
                            '& input': {
                              cursor: 'pointer',
                              padding: 0,
                            },
                            '& input::placeholder': {
                              color: 'inherit',
                              opacity: 0.7,
                            },
                          }}
                        />
                      </Box>
                    </Box>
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
                  <Button
                    key={tab.id}
                    ref={el => {
                      tabRefs.current[index] = el;
                    }}
                    onClick={() => handleTabClick(index)}
                    sx={{
                      position: 'relative',
                      zIndex: 10,
                      flex: 1,
                      height: config.height,
                      borderRadius: config.borderRadius - 1,
                      fontWeight: 600,
                      fontSize: config.fontSize,
                      textTransform: 'none',
                      color: 'text.primary',
                      transition: 'background-color 300ms',
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 1,
                      '&:hover': {
                        backgroundColor: t => (isActive ? 'transparent' : t.palette.action.hover),
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: config.showCaptions ? 'column' : 'row',
                        justifyContent: 'center',
                        alignItems: config.showCaptions ? 'flex-start' : 'center',
                        gap: config.showCaptions ? 0 : 0.75,
                        flex: 1,
                      }}
                    >
                      {config.showCaptions && (
                        <Box
                          sx={{
                            fontSize: config.captionFontSize,
                            fontWeight: 600,
                          }}
                        >
                          {tab.caption}
                        </Box>
                      )}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        {config.showIcons && <Icon size={config.iconSize} />}
                        <Box>{displayText}</Box>
                      </Box>
                    </Box>

                    {/* Search Button inside last tab */}
                    {index === 2 && (
                      <IconButton
                        onClick={e => {
                          e.stopPropagation();
                          handleSearch();
                        }}
                        disabled={!selectedDestination}
                        sx={{
                          width: config.searchButtonSize,
                          height: config.searchButtonSize,
                          borderRadius: 6,
                          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                          color: 'white',
                          flexShrink: 0,
                          '&:hover': {
                            background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
                          },
                          '&:disabled': {
                            background: theme.palette.action.disabledBackground,
                            color: theme.palette.action.disabled,
                          },
                        }}
                      >
                        <Search size={config.searchButtonSize * 0.42} />
                      </IconButton>
                    )}
                  </Button>
                );
              })}
            </Box>
          </Paper>

          {/* Floating Dropdown Panel */}
          {activeTab !== null &&
            !isMobile &&
            createPortal(
              <Box
                sx={{
                  position: 'fixed',
                  top: `${dropdownPosition.top}px`,
                  left: `${dropdownPosition.left}px`,
                  transform: `translateX(calc(-50% + ${dropdownOffset}px - ${
                    anchorRef.current?.offsetWidth ? anchorRef.current.offsetWidth / 2 : 0
                  }px))`,
                  transition: 'transform 350ms cubic-bezier(0.25, 0.46, 0.45, 0.94), width 350ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                  zIndex: 2400,
                  width: {
                    xs: '90vw',
                    sm: '80vw',
                    md: activeTab === 0 ? '400px' : activeTab === 1 ? '500px' : '400px',
                    lg: activeTab === 0 ? '400px' : activeTab === 1 ? '500px' : '400px',
                  },
                  maxWidth: '95vw',
                }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: config.padding,

                    borderRadius: 8,
                    boxShadow: '0 12px 48px rgba(0, 0, 0, 0.15)',
                  }}
                >
                  <Box
                    sx={{
                      position: 'relative',
                      '& > *': {
                        transition: 'opacity 200ms ease-in-out',
                      },
                    }}
                  >
                    {/* Destination Panel */}
                    <Box sx={{ display: activeTab === 0 ? 'block' : 'none' }}>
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
                    </Box>

                    {/* Dates Panel */}
                    <Box sx={{ display: activeTab === 1 ? 'block' : 'none' }}>
                      <DatePickerContent
                        checkIn={dateRange.checkIn}
                        checkOut={dateRange.checkOut}
                        onDatesChange={handleDatesChange}
                        showTabs={true}
                        enableTouchGestures={false}
                        compact={false}
                      />
                    </Box>

                    {/* Guests Panel */}
                    <Box sx={{ display: activeTab === 2 ? 'block' : 'none' }}>
                      <OccupancyPickerContent
                        occupancy={occupancy}
                        onOccupancyChange={handleOccupancyChange}
                        maxRooms={5}
                        maxGuestsPerRoom={10}
                        maxChildAge={17}
                        variant="desktop"
                      />
                    </Box>
                  </Box>
                </Paper>
              </Box>,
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
        </Box>
      </ClickAwayListener>
    </Container>
  );
};
