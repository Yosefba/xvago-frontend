import React, { useState, useRef, useCallback } from 'react';
import { Box, ClickAwayListener, useTheme, useMediaQuery } from '@mui/material';
import { useSearch } from '../../context/SearchContext';
import { DatePickerInput } from './DatePickerInput';
import { MobileDatePickerDrawer } from './MobileDatePickerDrawer';
import { DesktopDatePickerPopover } from './DesktopDatePickerPopover';

interface AdaptiveDatePickerProps {
  placeholder?: string;
  size?: 'small' | 'medium';
}

export const AdaptiveDatePicker: React.FC<AdaptiveDatePickerProps> = ({
  placeholder = 'Select dates',
  size = 'medium',
}) => {
  const { dateRange, setDateRange } = useSearch();
  const { checkIn, checkOut } = dateRange;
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
    (newCheckIn: Date | null, newCheckOut: Date | null) => {
      setDateRange({ checkIn: newCheckIn, checkOut: newCheckOut });
    },
    [setDateRange],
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
    <>
      {isMobile ? (
        <>
          {/* Mobile: Just the input field that opens drawer */}
          <Box onClick={handleMobileInputClick}>
            <DatePickerInput
              checkIn={checkIn}
              checkOut={checkOut}
              placeholder={placeholder}
              size={size}
              readOnly
            />
          </Box>

          {/* Mobile Drawer */}
          <MobileDatePickerDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
        </>
      ) : (
        /* Desktop: Input + Popover wrapped in ClickAwayListener */
        <ClickAwayListener onClickAway={handleClickAway}>
          <Box>
            <Box ref={anchorRef}>
              <DatePickerInput
                checkIn={checkIn}
                checkOut={checkOut}
                placeholder={placeholder}
                size={size}
                inputRef={inputRef}
                onFocus={handleInputFocus}
                onClick={handleInputFocus}
              />
            </Box>

            <DesktopDatePickerPopover
              open={isOpen}
              anchorEl={anchorRef.current}
              checkIn={checkIn}
              checkOut={checkOut}
              onClose={() => setIsOpen(false)}
              onApply={handleDesktopApply}
            />
          </Box>
        </ClickAwayListener>
      )}
    </>
  );
};
