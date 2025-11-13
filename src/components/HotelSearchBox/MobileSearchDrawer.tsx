import React, { useEffect, useState } from 'react';
import { Box, TextField, Typography, InputAdornment, IconButton, CircularProgress, Grow } from '@mui/material';
import { Search, Close } from '@mui/icons-material';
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
  onReset: () => void;
}

export const MobileSearchDrawer: React.FC<MobileSearchDrawerProps> = ({
  open,
  onOpenChange,
  inputValue,
  onInputChange,
  options,
  loading,
  onReset,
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

  const destinations = options.filter(opt => opt.type === 'destination');
  const hotels = options.filter(opt => opt.type === 'hotel');

  const handleHotelClick = (hotel: SearchOption) => {
    if (hotel.type === 'hotel') {
      navigate(`/hotels/${hotel.hid}`);
      onOpenChange(false);
      onReset();
    }
  };

  const handleDestinationClick = () => {
    onOpenChange(false);
    onReset();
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
              onClick={() => onOpenChange(false)}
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
          <Box sx={{ flexShrink: 0, px: 2, pt: 2, pb: 1 }}>
            <TextField
              value={inputValue}
              onChange={e => onInputChange(e.target.value)}
              placeholder="Search hotels and destinations..."
              size="medium"
              autoFocus
              fullWidth
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search fontSize="small" sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <>
                      {loading && <CircularProgress color="inherit" size={20} sx={{ mr: 1, color: 'text.secondary' }} />}
                      {inputValue && (
                        <Grow in={!!inputValue} timeout={300}>
                          <IconButton
                            size="small"
                            onClick={() => onInputChange('')}
                            edge="end"
                            sx={{
                              padding: '4px',
                              transition: 'color 0.2s',
                              '&:hover': {
                                color: 'error.main',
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
                  transition: 'all 0.2s',
                  '&:hover fieldset': {
                    borderColor: 'primary.main',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'primary.main',
                    borderWidth: '2px',
                  },
                },
              }}
            />
          </Box>

          {inputValue.length < 2 ? (
            <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
              <Search sx={{ fontSize: 48, mb: 2, opacity: 0.3 }} />
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                Type at least 2 characters to search
              </Typography>
            </Box>
          ) : options.length === 0 && !loading ? (
            <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                No results found
              </Typography>
              <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
                Try searching with different keywords
              </Typography>
            </Box>
          ) : (
            <Box overflow={'auto'}>
              {hotels.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography
                    variant="overline"
                    sx={{
                      color: 'text.secondary',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      letterSpacing: '0.8px',
                      px: 1,
                      pb: 1,
                      display: 'block',
                    }}
                  >
                    Hotels ({hotels.length})
                  </Typography>
                  {hotels.map(hotel => (
                    <SearchResultItem key={`hotel-${hotel.id}`} option={hotel} onClick={() => handleHotelClick(hotel)} />
                  ))}
                </Box>
              )}

              {destinations.length > 0 && (
                <Box>
                  <Typography
                    variant="overline"
                    sx={{
                      color: 'text.secondary',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      letterSpacing: '0.8px',
                      px: 1,
                      pb: 1,
                      display: 'block',
                    }}
                  >
                    Destinations ({destinations.length})
                  </Typography>
                  {destinations.map(dest => (
                    <SearchResultItem key={`dest-${dest.id}`} option={dest} onClick={handleDestinationClick} />
                  ))}
                </Box>
              )}
            </Box>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};
