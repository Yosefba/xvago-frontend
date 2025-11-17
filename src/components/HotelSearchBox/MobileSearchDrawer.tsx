import React, { useEffect, useState } from 'react';
import { Box, Typography, IconButton, Alert } from '@mui/material';
import { Close, ErrorOutline } from '@mui/icons-material';
import { Drawer } from 'vaul';
import { SearchOption } from './types';
import { SearchInput } from './SearchInput';
import { SearchResults } from './SearchResults';
import { useSearch } from '../../context/SearchContext';

interface MobileSearchDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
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

export const MobileSearchDrawer: React.FC<MobileSearchDrawerProps> = ({
  open,
  onOpenChange,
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
  const { setSelectedDestination } = useSearch();
  const [viewportHeight, setViewportHeight] = useState<number>(window.visualViewport?.height || window.innerHeight);

  // Handle viewport height changes (especially for mobile keyboard)
  useEffect(() => {
    const updateHeight = () => {
      const height = window.visualViewport?.height || window.innerHeight;
      setViewportHeight(height);
    };

    // Listen to visualViewport for better mobile keyboard support
    window.visualViewport?.addEventListener('resize', updateHeight);
    window.addEventListener('resize', updateHeight);

    return () => {
      window.visualViewport?.removeEventListener('resize', updateHeight);
      window.removeEventListener('resize', updateHeight);
    };
  }, []);

  const handleOptionClick = (option: SearchOption) => {
    // Save to recent searches
    onSaveToRecentSearches?.(option);

    // Update selected destination in context (don't navigate yet)
    setSelectedDestination(option);

    // Update input to show selected destination name
    onInputChange(option.name);

    // Close drawer
    onOpenChange(false);
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        {/* Overlay */}
        <Drawer.Overlay
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(2px)',
            zIndex: 1400,
          }}
        />

        {/* Drawer Content */}
        <Drawer.Content
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            minHeight: 0.8 * viewportHeight,
            maxHeight: viewportHeight,
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#ffffff',
            borderTopLeftRadius: '20px',
            borderTopRightRadius: '20px',
            zIndex: 1500,
            outline: 'none',
          }}
        >
          {/* Drag Handle */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              pt: 1.5,
              pb: 1,
              cursor: 'grab',
              '&:active': {
                cursor: 'grabbing',
              },
            }}
          >
            <Box
              sx={{
                width: '40px',
                height: '4px',
                backgroundColor: 'divider',
                borderRadius: '2px',
              }}
            />
          </Box>

          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              pb: 2,
            }}
          >
            <Drawer.Title asChild>
              <Typography
                variant="h6"
                sx={{
                  fontSize: '1.25rem',
                  fontWeight: 600,
                }}
              >
                Search Hotels
              </Typography>
            </Drawer.Title>
            <IconButton
              size="small"
              onClick={() => {
                onOpenChange(false);
              }}
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: 'text.primary',
                  backgroundColor: 'action.hover',
                },
              }}
            >
              <Close />
            </IconButton>
          </Box>

          {/* Search input */}
          <Box sx={{ flexShrink: 0, px: 2, pb: 2 }}>
            <SearchInput
              value={inputValue}
              onChange={onInputChange}
              loading={loading}
              error={error}
              autoFocus
              sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 4 }}
            />
          </Box>

          {/* Error State */}
          {error && (
            <Box sx={{ px: 2, pb: 2 }}>
              <Alert
                severity="error"
                icon={<ErrorOutline />}
                sx={{
                  borderRadius: 2,
                  '& .MuiAlert-message': {
                    fontSize: '0.875rem',
                  },
                }}
              >
                {error}
              </Alert>
            </Box>
          )}

          {/* Results/Empty States */}
          <Box sx={{ flex: 1, overflow: 'auto', px: 2 }}>
            <SearchResults
              inputValue={inputValue}
              options={options}
              recentSearches={recentSearches}
              loading={loading}
              error={error}
              onOptionClick={handleOptionClick}
              onClearRecentSearches={onClearRecentSearches}
            />
          </Box>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
