import React, { useState, useRef } from 'react';
import { Box, Typography, IconButton, ClickAwayListener, Fade, useTheme, useMediaQuery } from '@mui/material';
import { Search } from '@mui/icons-material';
import { useHotelSearch } from './useHotelSearch';
import { MobileSearchDrawer } from './MobileSearchDrawer';
import { DesktopAutocomplete } from './DesktopAutocomplete';

interface HotelSearchBoxProps {
  title?: string | null;
}

export const HotelSearchBox: React.FC<HotelSearchBoxProps> = ({ title }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const { inputValue, setInputValue, options, loading, resetSearch } = useHotelSearch();

  const handleExpandClick = () => {
    setIsExpanded(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 200);
  };

  const handleCollapseClick = () => {
    setIsExpanded(false);
    resetSearch();
  };

  const handleClickAway = () => {
    if (isExpanded) {
      handleCollapseClick();
    }
  };

  // If no title provided, always show full search
  if (!title) {
    if (isMobile) {
      return (
        <>
          <IconButton
            onClick={() => setDrawerOpen(true)}
            size="small"
            sx={{
              color: 'text.secondary',
              transition: 'all 0.2s',
              '&:hover': {
                color: 'primary.main',
                backgroundColor: 'action.hover',
              },
            }}
          >
            <Search fontSize="small" />
          </IconButton>
          <MobileSearchDrawer
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            inputValue={inputValue}
            onInputChange={setInputValue}
            options={options}
            loading={loading}
            onReset={resetSearch}
          />
        </>
      );
    }

    return <DesktopAutocomplete inputValue={inputValue} onInputChange={setInputValue} options={options} loading={loading} onReset={resetSearch} />;
  }

  // Compact search with expand/collapse functionality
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
              transition: 'all 0.2s',
              '&:hover': {
                color: 'primary.main',
                backgroundColor: 'action.hover',
              },
            }}
          >
            <Search fontSize="small" />
          </IconButton>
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
        </Box>
        <MobileSearchDrawer
          open={drawerOpen}
          onOpenChange={setDrawerOpen}
          inputValue={inputValue}
          onInputChange={setInputValue}
          options={options}
          loading={loading}
          onReset={resetSearch}
        />
      </>
    );
  }

  // Desktop: use expand/collapse functionality
  return (
    <ClickAwayListener onClickAway={handleClickAway}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          position: 'relative',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            maxWidth: '100%',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              width: isExpanded ? { xs: '240px', sm: '320px', md: '420px', lg: '480px' } : '30px',
              overflow: 'visible',
              flexShrink: 0,
            }}
          >
            {!isExpanded ? (
              <IconButton
                onClick={handleExpandClick}
                size="small"
                sx={{
                  color: 'text.secondary',
                  transition: 'all 0.2s',
                  '&:hover': {
                    color: 'primary.main',
                    backgroundColor: 'action.hover',
                  },
                }}
              >
                <Search fontSize="small" />
              </IconButton>
            ) : (
              <Fade in={isExpanded} timeout={200}>
                <Box sx={{ width: '100%', position: 'relative' }}>
                  <DesktopAutocomplete
                    inputValue={inputValue}
                    onInputChange={setInputValue}
                    options={options}
                    loading={loading}
                    onReset={handleCollapseClick}
                    autoFocus
                    showCloseButton
                    inputRef={inputRef}
                    open={inputValue.length >= 2}
                  />
                </Box>
              </Fade>
            )}
          </Box>

          <Box
            sx={{
              display: isExpanded ? 'none' : 'flex',
              alignItems: 'center',
              overflow: 'hidden',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              maxWidth: {
                sm: '200px',
                md: '300px',
                lg: '400px',
              },
              minWidth: 0,
              flex: '0 1 auto',
            }}
          >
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
                width: '100%',
              }}
            >
              {title}
            </Typography>
          </Box>
        </Box>
      </Box>
    </ClickAwayListener>
  );
};
