import React, { useState, useRef, useCallback } from 'react';
import { Box, Typography, IconButton, ClickAwayListener, Fade, alpha, useTheme, useMediaQuery } from '@mui/material';
import { Search } from '@mui/icons-material';
import { useHotelSearch } from './useHotelSearch';
import { DesktopAutocomplete } from './DesktopAutocomplete';
import { MobileSearchDrawer } from './MobileSearchDrawer';

interface HotelSearchBoxProps {
  title?: string | null;
}

export const HotelSearchBox: React.FC<HotelSearchBoxProps> = ({ title }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const {
    inputValue,
    setInputValue,
    options,
    loading,
    error,
    recentSearches,
    resetSearch,
    saveToRecentSearches,
    clearRecentSearches,
  } = useHotelSearch();

  const handleExpandClick = useCallback(() => {
    setIsExpanded(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 150);
  }, []);

  const handleCollapseClick = useCallback(() => {
    setIsExpanded(false);
    resetSearch();
  }, [resetSearch]);

  const handleClickAway = useCallback(() => {
    if (isExpanded) {
      // Small delay to allow option selection to complete
      setTimeout(() => {
        handleCollapseClick();
      }, 100);
    }
  }, [isExpanded, handleCollapseClick]);

  // Shared search component configuration
  const searchProps = {
    inputValue,
    onInputChange: setInputValue,
    options,
    loading,
    error,
    recentSearches,
    onSaveToRecentSearches: saveToRecentSearches,
    onClearRecentSearches: clearRecentSearches,
  };

  // Mobile: Always show search icon that opens drawer
  if (isMobile) {
    return (
      <>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <IconButton
            onClick={() => setDrawerOpen(true)}
            size="small"
            sx={{
              color: 'text.secondary',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                color: 'primary.main',
                backgroundColor: alpha(theme.palette.primary.main, 0.08),
                transform: 'scale(1.1)',
              },
            }}
            aria-label="Open search"
          >
            <Search fontSize="small" />
          </IconButton>
          {title && (
            <Typography
              variant="h6"
              noWrap
              sx={{
                fontWeight: 600,
                color: 'text.primary',
                fontSize: { xs: '0.875rem', sm: '1rem' },
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {title}
            </Typography>
          )}
        </Box>
        <MobileSearchDrawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          inputValue={inputValue}
          onInputChange={setInputValue}
          options={options}
          loading={loading}
          error={error}
          recentSearches={recentSearches}
          onReset={resetSearch}
          onSaveToRecentSearches={saveToRecentSearches}
          onClearRecentSearches={clearRecentSearches}
        />
      </>
    );
  }

  // Desktop Mode 1: Always show full search (no title provided)
  if (!title) {
    return (
      <Box
        sx={{
          width: '100%',
          maxWidth: 600,
          mx: 'auto',
        }}
      >
        <DesktopAutocomplete
          {...searchProps}
          onReset={resetSearch}
        />
      </Box>
    );
  }

  // Desktop Mode 2: Compact search with expand/collapse functionality (title provided)
  return (
    <ClickAwayListener onClickAway={handleClickAway}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          position: 'relative',
          height: 40,
        }}
      >
        {/* Expandable search container */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            position: 'relative',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            width: isExpanded ? { sm: '380px', md: '480px', lg: '560px' } : 'auto',
            zIndex: isExpanded ? 1300 : 1,
          }}
        >
          {/* Collapsed state: Search icon button */}
          {!isExpanded && (
            <Fade in={!isExpanded} timeout={200}>
              <IconButton
                onClick={handleExpandClick}
                size="small"
                sx={{
                  color: 'text.secondary',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  position: 'relative',
                  '&:hover': {
                    color: 'primary.main',
                    backgroundColor: alpha(theme.palette.primary.main, 0.08),
                    transform: 'scale(1.1)',
                  },
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    inset: -2,
                    borderRadius: '50%',
                    border: '2px solid transparent',
                    transition: 'border-color 0.3s',
                  },
                  '&:hover::after': {
                    borderColor: alpha(theme.palette.primary.main, 0.2),
                  },
                }}
                aria-label="Open search"
              >
                <Search fontSize="small" />
              </IconButton>
            </Fade>
          )}

          {/* Expanded state: Full search input */}
          {isExpanded && (
            <Fade in={isExpanded} timeout={300}>
              <Box
                sx={{
                  width: '100%',
                  position: 'relative',
                }}
              >
                <DesktopAutocomplete
                  {...searchProps}
                  onReset={handleCollapseClick}
                  autoFocus
                  showCloseButton
                  inputRef={inputRef}
                  open={inputValue.length >= 2 || (!inputValue && recentSearches.length > 0)}
                />
              </Box>
            </Fade>
          )}
        </Box>

        {/* Title (visible when collapsed) */}
        {!isExpanded && (
          <Fade in={!isExpanded} timeout={200}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                ml: 1,
                overflow: 'hidden',
                maxWidth: { sm: '240px', md: '320px', lg: '400px' },
              }}
            >
              <Typography
                variant="h6"
                noWrap
                sx={{
                  fontWeight: 600,
                  color: 'text.primary',
                  fontSize: { sm: '0.95rem', md: '1.05rem' },
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  letterSpacing: '-0.01em',
                }}
              >
                {title}
              </Typography>
            </Box>
          </Fade>
        )}
      </Box>
    </ClickAwayListener>
  );
};
