import React, { useState, useRef, useCallback } from 'react';
import { Box, ClickAwayListener, useTheme, useMediaQuery } from '@mui/material';
import { useSearch } from '../../context/SearchContext';
import { OccupancyPickerInput } from './OccupancyPickerInput';
import { MobileOccupancyPickerDrawer } from './MobileOccupancyPickerDrawer';
import { DesktopOccupancyPickerPopover } from './DesktopOccupancyPickerPopover';

interface AdaptiveOccupancyPickerProps {
  placeholder?: string;
  maxRooms?: number;
  maxGuestsPerRoom?: number;
  maxChildAge?: number;
}

export const AdaptiveOccupancyPicker: React.FC<AdaptiveOccupancyPickerProps> = ({
  placeholder = 'Select guests',
  maxRooms = 5,
  maxGuestsPerRoom = 10,
  maxChildAge = 17,
}) => {
  const { occupancy, setOccupancy } = useSearch();
  const [isOpen, setIsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleInputFocus = useCallback(() => {
    if (isMobile) {
      setDrawerOpen(true);
    } else {
      setIsOpen(true);
    }
  }, [isMobile]);

  const handleClickAway = useCallback(() => {
    if (!isMobile) {
      setIsOpen(false);
    }
  }, [isMobile]);

  const handleDrawerClose = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const handleDesktopApply = useCallback(
    (newOccupancy: typeof occupancy) => {
      setOccupancy(newOccupancy);
    },
    [setOccupancy],
  );

  // For mobile, prevent the desktop input from being focused
  const handleMobileInputClick = useCallback(
    (e: React.MouseEvent) => {
      if (isMobile) {
        e.preventDefault();
        setDrawerOpen(true);
      }
    },
    [isMobile],
  );

  return (
    <Box sx={{ height: '100%' }}>
      {isMobile ? (
        <Box sx={{ height: '100%' }}>
          {/* Mobile: Just the input field that opens drawer */}
          <Box onClick={handleMobileInputClick} sx={{ height: '100%' }}>
            <OccupancyPickerInput occupancy={occupancy} placeholder={placeholder} readOnly />
          </Box>

          {/* Mobile Drawer */}
          <MobileOccupancyPickerDrawer
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            maxRooms={maxRooms}
            maxGuestsPerRoom={maxGuestsPerRoom}
            maxChildAge={maxChildAge}
          />
        </Box>
      ) : (
        /* Desktop: Input + Popover wrapped in ClickAwayListener */
        <ClickAwayListener onClickAway={handleClickAway}>
          <Box sx={{ height: '100%' }}>
            <Box ref={anchorRef} sx={{ height: '100%' }}>
              <OccupancyPickerInput
                occupancy={occupancy}
                placeholder={placeholder}
                inputRef={inputRef}
                onFocus={handleInputFocus}
                onClick={handleInputFocus}
              />
            </Box>

            <DesktopOccupancyPickerPopover
              open={isOpen}
              anchorEl={anchorRef.current}
              occupancy={occupancy}
              onClose={() => setIsOpen(false)}
              onApply={handleDesktopApply}
              maxRooms={maxRooms}
              maxGuestsPerRoom={maxGuestsPerRoom}
              maxChildAge={maxChildAge}
            />
          </Box>
        </ClickAwayListener>
      )}
    </Box>
  );
};
