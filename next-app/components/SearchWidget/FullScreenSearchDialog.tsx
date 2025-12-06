'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogOverlay, DialogPortal } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { X, MapPin, Calendar, Users, Search } from 'lucide-react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useSearch } from '../../contexts/SearchContext';
import { useHotelSearch, SearchResults } from '../HotelSearchBox';
import { DatePickerContent } from '../HotelSearchBox/DatePickerContent';
import { OccupancyPickerContent } from '../HotelSearchBox/OccupancyPickerContent';

interface FullScreenSearchDialogProps {
  open: boolean;
  onClose: () => void;
  onSearch?: () => void;
}

type SearchStep = 'destination' | 'dates' | 'occupancy';

// Custom DialogContent with slide-up animation
const SlideUpDialogContent = ({ className, children, ...props }: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>) => (
  <DialogPortal>
    <DialogOverlay className="bg-black/50" />
    <DialogPrimitive.Content
      className={cn(
        'fixed inset-0 z-50 flex flex-col bg-background',
        'data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=open]:duration-300',
        'data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=closed]:duration-200',
        className,
      )}
      {...props}
    >
      {children}
    </DialogPrimitive.Content>
  </DialogPortal>
);

export const FullScreenSearchDialog: React.FC<FullScreenSearchDialogProps> = ({ open, onClose, onSearch }) => {
  const { selectedDestination, dateRange, setDateRange, occupancy, setOccupancy, setSelectedDestination, performSearch } = useSearch();

  const [activeStep, setActiveStep] = useState<SearchStep>('destination');
  const destinationInputRef = React.useRef<HTMLInputElement>(null);

  // Hotel search functionality
  const { inputValue, setInputValue, options, loading, error, recentSearches, saveToRecentSearches, clearRecentSearches } =
    useHotelSearch();

  // Sync input value with selected destination
  useEffect(() => {
    if (selectedDestination) {
      setInputValue(selectedDestination.name);
    }
  }, [selectedDestination, setInputValue]);

  // Auto-focus destination input when dialog opens
  useEffect(() => {
    if (open && activeStep === 'destination') {
      setTimeout(() => {
        destinationInputRef.current?.focus();
      }, 100);
    }
  }, [open, activeStep]);

  // Handle option selection from search results
  const handleOptionClick = useCallback(
    (option: any) => {
      saveToRecentSearches(option);
      setSelectedDestination(option);
      setInputValue(option.name);
      // Move to next step
      setActiveStep('dates');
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

  const handleSearch = () => {
    if (selectedDestination && dateRange.checkIn && dateRange.checkOut) {
      performSearch();
      onSearch?.();
      onClose();
    }
  };

  const handleClose = () => {
    setActiveStep('destination');
    onClose();
  };

  const canSearch = selectedDestination && dateRange.checkIn && dateRange.checkOut;

  // Format date range for display
  const getDateRangeText = () => {
    if (!dateRange.checkIn || !dateRange.checkOut) {
      return 'Select dates';
    }
    return `${format(dateRange.checkIn, 'MMM d')} - ${format(dateRange.checkOut, 'MMM d, yyyy')}`;
  };

  // Format occupancy for display
  const getOccupancyText = () => {
    const totalAdults = occupancy.reduce((sum, room) => sum + room.adults, 0);
    const totalChildren = occupancy.reduce((sum, room) => sum + room.children.length, 0);
    const totalGuests = totalAdults + totalChildren;

    const roomText = occupancy.length === 1 ? 'room' : 'rooms';
    const guestText = totalGuests === 1 ? 'guest' : 'guests';
    return `${occupancy.length} ${roomText}, ${totalGuests} ${guestText}`;
  };

  return (
    <Dialog open={open} onOpenChange={isOpen => !isOpen && handleClose()}>
      <SlideUpDialogContent className="p-0">
        {/* Header */}
        <div className="sticky top-0 z-[1100] border-b">
          <div className="flex items-center justify-between p-4 px-6">
            <h2 className="text-xl font-semibold">Search Hotels</h2>
            <Button variant="ghost" size="icon" onClick={handleClose} className="shadow-md rounded-full border cursor-pointer">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto pb-4">
          {/* Destination Section */}
          <div className="px-4 pt-6 pb-4">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">Where to?</span>
            <div
              onClick={() => {
                setActiveStep('destination');
                setTimeout(() => destinationInputRef.current?.focus(), 100);
              }}
              className={`p-3 border rounded-xl cursor-text transition-all hover:border-primary ${
                activeStep === 'destination' ? 'border-primary' : 'border-border'
              }`}
            >
              <div className="flex items-center gap-3">
                <MapPin size={20} className={activeStep === 'destination' ? 'text-primary' : 'text-muted-foreground'} />
                <Input
                  ref={destinationInputRef}
                  placeholder="Search destinations..."
                  value={inputValue}
                  onChange={e => {
                    const newValue = e.target.value;
                    setInputValue(newValue);
                    if (selectedDestination && newValue !== selectedDestination.name) {
                      setSelectedDestination(null);
                    }
                    setActiveStep('destination');
                  }}
                  onFocus={() => setActiveStep('destination')}
                  className="border-0 p-0 h-auto text-base font-medium focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
            </div>

            {/* Search Results */}
            {activeStep === 'destination' && (
              <div className="mt-4">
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
            )}
          </div>

          <Separator className="my-4" />

          {/* Dates Section */}
          <div className="px-4 pb-4">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">When?</span>
            <div
              onClick={() => setActiveStep('dates')}
              className={`p-3 border rounded-xl cursor-pointer transition-all hover:border-primary ${
                activeStep === 'dates' ? 'border-primary' : 'border-border'
              }`}
            >
              <div className="flex items-center gap-3">
                <Calendar size={20} className={activeStep === 'dates' ? 'text-primary' : 'text-muted-foreground'} />
                <span className={`text-base font-medium ${dateRange.checkIn ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {getDateRangeText()}
                </span>
              </div>
            </div>

            {/* Date Picker */}
            {activeStep === 'dates' && (
              <div className="mt-4">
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
                    className="w-full mt-4 py-5 rounded-lg font-semibold"
                  >
                    Continue to Guests
                  </Button>
                )}
              </div>
            )}
          </div>

          <Separator className="my-4" />

          {/* Occupancy Section */}
          <div className="px-4 pb-4">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">Who?</span>
            <div
              onClick={() => setActiveStep('occupancy')}
              className={`p-3 border rounded-xl cursor-pointer transition-all hover:border-primary ${
                activeStep === 'occupancy' ? 'border-primary' : 'border-border'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users size={20} className={activeStep === 'occupancy' ? 'text-primary' : 'text-muted-foreground'} />
                <span className="text-base font-medium text-foreground">{getOccupancyText()}</span>
              </div>
            </div>

            {/* Occupancy Picker */}
            {activeStep === 'occupancy' && (
              <div className="mt-4">
                <OccupancyPickerContent
                  occupancy={occupancy}
                  onOccupancyChange={handleOccupancyChange}
                  maxRooms={5}
                  maxGuestsPerRoom={10}
                  maxChildAge={17}
                  variant="mobile"
                />
              </div>
            )}
          </div>
        </div>

        {/* Footer with Search Button */}
        <div className="sticky bottom-0 z-[1100] p-4 pt-3 border-t bg-background">
          <Button
            variant="default"
            size="lg"
            disabled={!canSearch}
            onClick={handleSearch}
            className="w-full py-7 font-semibold text-base shadow-none hover:shadow-lg hover:shadow-primary/30 transition-shadow cursor-pointer"
          >
            <Search size={20} className="mr-2" />
            Search Hotels
          </Button>
        </div>
      </SlideUpDialogContent>
    </Dialog>
  );
};
