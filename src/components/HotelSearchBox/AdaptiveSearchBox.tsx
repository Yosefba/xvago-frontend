import React, { useState, useRef, useCallback } from 'react';
import { Box, Popper, Paper, ClickAwayListener, Fade, styled, alpha, useTheme, useMediaQuery } from '@mui/material';
import { SearchOption } from './types';
import { SearchInput } from './SearchInput';
import { SearchResults } from './SearchResults';
import { MobileSearchDrawer } from './MobileSearchDrawer';
import { useSearch } from '../../context/SearchContext';

const StyledPopper = styled(Popper)(({ theme }) => ({
  zIndex: 1400,
  width: '500px',
}));

const StyledPaper = styled(Paper)(({ theme }) => ({
  marginTop: theme.spacing(0.5),
  maxHeight: '420px',
  overflow: 'auto',
  boxShadow: '0 12px 48px rgba(0, 0, 0, 0.15)',
  borderRadius: theme.spacing(2),
  border: `1px solid ${theme.palette.divider}`,
  padding: theme.spacing(1),
  '&::-webkit-scrollbar': {
    width: '8px',
  },
  '&::-webkit-scrollbar-track': {
    backgroundColor: 'transparent',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: alpha(theme.palette.text.primary, 0.2),
    borderRadius: '4px',
    '&:hover': {
      backgroundColor: alpha(theme.palette.text.primary, 0.3),
    },
  },
}));

interface AdaptiveSearchBoxProps {
  inputValue: string;
  onInputChange: (value: string) => void;
  options: SearchOption[];
  loading: boolean;
  error: string | null;
  recentSearches: SearchOption[];
  onReset: () => void;
  onSaveToRecentSearches?: (option: SearchOption) => void;
  onClearRecentSearches?: () => void;
}

export const AdaptiveSearchBox: React.FC<AdaptiveSearchBoxProps> = ({
  inputValue,
  onInputChange,
  options,
  loading,
  error,
  recentSearches,
  onReset,
  onSaveToRecentSearches,
  onClearRecentSearches,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const { setSelectedDestination } = useSearch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleOptionClick = useCallback(
    (option: SearchOption) => {
      // Save to recent searches
      onSaveToRecentSearches?.(option);

      // Update selected destination in context (don't navigate yet)
      setSelectedDestination(option);

      // Update input to show selected destination name
      onInputChange(option.name);

      // Close dropdown/drawer
      setIsOpen(false);
      setDrawerOpen(false);
    },
    [setSelectedDestination, onInputChange, onSaveToRecentSearches],
  );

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
          <Box onClick={handleMobileInputClick} sx={{ height: '100%' }}>
            <SearchInput
              value={inputValue}
              onChange={onInputChange}
              loading={loading}
              error={error}
              placeholder="Search hotels and destinations..."
              sx={{ height: '100%' }}
            />
          </Box>

          {/* Mobile Drawer */}
          <MobileSearchDrawer
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            inputValue={inputValue}
            onInputChange={onInputChange}
            options={options}
            loading={loading}
            error={error}
            recentSearches={recentSearches}
            onReset={handleDrawerClose}
            onSaveToRecentSearches={onSaveToRecentSearches}
            onClearRecentSearches={onClearRecentSearches}
          />
        </>
      ) : (
        /* Desktop: Input + Popover wrapped in ClickAwayListener */
        <ClickAwayListener onClickAway={handleClickAway}>
          <Box sx={{ height: '100%' }}>
            <Box ref={anchorRef} sx={{ height: '100%' }}>
              <SearchInput
                value={inputValue}
                onChange={onInputChange}
                loading={loading}
                error={error}
                inputRef={inputRef}
                onFocus={handleInputFocus}
                sx={{ height: '100%' }}
              />
            </Box>

            <StyledPopper open={isOpen} anchorEl={anchorRef.current} placement="bottom-start" transition>
              {({ TransitionProps }) => (
                <Fade {...TransitionProps} timeout={200}>
                  <StyledPaper>
                    <SearchResults
                      inputValue={inputValue}
                      options={options}
                      recentSearches={recentSearches}
                      loading={loading}
                      error={error}
                      onOptionClick={handleOptionClick}
                      onClearRecentSearches={onClearRecentSearches}
                      showSectionHeaders={true}
                    />
                  </StyledPaper>
                </Fade>
              )}
            </StyledPopper>
          </Box>
        </ClickAwayListener>
      )}
    </>
  );
};
