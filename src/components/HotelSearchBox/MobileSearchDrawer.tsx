import React, { useEffect, useState } from 'react';
import {
  Box,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
  CircularProgress,
  Grow,
  Alert,
  Divider,
  alpha,
} from '@mui/material';
import { Search, Close, History, Clear, ErrorOutline } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { Drawer } from 'vaul';
import { SearchOption } from './types';
import { SearchResultItem } from './SearchResultItem';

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
  const navigate = useNavigate();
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

  const displayOptions = inputValue ? options : recentSearches;
  const destinations = displayOptions.filter(opt => opt.type === 'destination');
  const hotels = displayOptions.filter(opt => opt.type === 'hotel');

  const handleOptionClick = (option: SearchOption) => {
    // Save to recent searches
    onSaveToRecentSearches?.(option);

    // Navigate if it's a hotel
    if (option.type === 'hotel') {
      navigate(`/hotels/${option.hid}`);
      onOpenChange(false);
      onReset();
    }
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
            <Typography
              variant="h6"
              sx={{
                fontSize: '1.25rem',
                fontWeight: 600,
              }}
            >
              Search Hotels
            </Typography>
            <IconButton
              size="small"
              onClick={() => {
                onOpenChange(false);
                onReset();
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
            <TextField
              value={inputValue}
              onChange={e => onInputChange(e.target.value)}
              placeholder={loading ? 'Searching...' : error ? 'Try searching again...' : 'Search hotels and destinations...'}
              size="medium"
              autoFocus
              fullWidth
              error={!!error}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search
                        fontSize="small"
                        sx={{
                          color: error ? 'error.main' : 'text.secondary',
                          transition: 'color 0.2s',
                        }}
                      />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <>
                      {loading && <CircularProgress color="primary" size={20} sx={{ mr: 1 }} />}
                      {error && !loading && <ErrorOutline fontSize="small" sx={{ color: 'error.main', mr: 1 }} />}
                      {inputValue && (
                        <Grow in={!!inputValue} timeout={300}>
                          <IconButton
                            size="small"
                            onClick={() => onInputChange('')}
                            edge="end"
                            sx={{
                              padding: '4px',
                              transition: 'all 0.2s',
                              '&:hover': {
                                color: 'error.main',
                                backgroundColor: (theme: any) => alpha(theme.palette.error.main, 0.1),
                              },
                            }}
                          >
                            <Close fontSize="small" />
                          </IconButton>
                        </Grow>
                      )}
                    </>
                  ),
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'background.paper',
                  borderRadius: 3,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '& fieldset': {
                    borderColor: 'divider',
                    borderWidth: '1.5px',
                  },
                  '&:hover fieldset': {
                    borderColor: 'primary.main',
                    borderWidth: '1.5px',
                  },
                  '&.Mui-focused': {
                    boxShadow: (theme: any) =>
                      `0 0 0 3px ${alpha(theme.palette.primary.main, 0.12)}, 0 4px 12px ${alpha(
                        theme.palette.primary.main,
                        0.15
                      )}`,
                    '& fieldset': {
                      borderColor: 'primary.main',
                      borderWidth: '2px',
                    },
                  },
                },
              }}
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
            {!inputValue && recentSearches.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
                <History sx={{ fontSize: 48, mb: 2, opacity: 0.3 }} />
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  No recent searches
                </Typography>
                <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
                  Start typing to search for hotels
                </Typography>
              </Box>
            ) : inputValue.length < 2 ? (
              <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
                <Search sx={{ fontSize: 48, mb: 2, opacity: 0.3 }} />
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  Type at least 2 characters to search
                </Typography>
              </Box>
            ) : displayOptions.length === 0 && !loading && !error ? (
              <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
                <Search sx={{ fontSize: 48, mb: 2, opacity: 0.3 }} />
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  No results found
                </Typography>
                <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
                  Try searching with different keywords
                </Typography>
              </Box>
            ) : (
              <>
                {/* Recent Searches Header */}
                {!inputValue && recentSearches.length > 0 && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      mb: 2,
                      mt: 1,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <History sx={{ fontSize: 18, color: 'text.secondary' }} />
                      <Typography
                        variant="overline"
                        sx={{
                          color: 'text.secondary',
                          fontWeight: 700,
                          fontSize: '0.75rem',
                          letterSpacing: '0.8px',
                        }}
                      >
                        Recent Searches
                      </Typography>
                    </Box>
                    {onClearRecentSearches && (
                      <IconButton
                        size="small"
                        onClick={onClearRecentSearches}
                        sx={{
                          padding: 0.5,
                          '&:hover': {
                            color: 'error.main',
                          },
                        }}
                      >
                        <Clear sx={{ fontSize: 16 }} />
                      </IconButton>
                    )}
                  </Box>
                )}

                {/* Hotels Section */}
                {hotels.length > 0 && (
                  <Box sx={{ mb: 3 }}>
                    {inputValue && (
                      <Typography
                        variant="overline"
                        sx={{
                          color: 'text.secondary',
                          fontWeight: 700,
                          fontSize: '0.75rem',
                          letterSpacing: '0.8px',
                          pb: 1,
                          display: 'block',
                        }}
                      >
                        Hotels ({hotels.length})
                      </Typography>
                    )}
                    {hotels.map(hotel => (
                      <SearchResultItem
                        key={`hotel-${hotel.id}`}
                        option={hotel}
                        onClick={() => handleOptionClick(hotel)}
                        isRecent={!inputValue}
                      />
                    ))}
                  </Box>
                )}

                {/* Divider between sections */}
                {hotels.length > 0 && destinations.length > 0 && <Divider sx={{ my: 2 }} />}

                {/* Destinations Section */}
                {destinations.length > 0 && (
                  <Box sx={{ mb: 3 }}>
                    {inputValue && (
                      <Typography
                        variant="overline"
                        sx={{
                          color: 'text.secondary',
                          fontWeight: 700,
                          fontSize: '0.75rem',
                          letterSpacing: '0.8px',
                          pb: 1,
                          display: 'block',
                        }}
                      >
                        Destinations ({destinations.length})
                      </Typography>
                    )}
                    {destinations.map(dest => (
                      <SearchResultItem
                        key={`dest-${dest.id}`}
                        option={dest}
                        onClick={() => handleOptionClick(dest)}
                        isRecent={!inputValue}
                      />
                    ))}
                  </Box>
                )}
              </>
            )}
          </Box>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
