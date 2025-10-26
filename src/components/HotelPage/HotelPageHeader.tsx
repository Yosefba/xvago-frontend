import { useState } from 'react';
import { Box, Typography, Chip, IconButton, Button, Tooltip } from '@mui/material';
import { Star, Favorite, FavoriteBorder, Info } from '@mui/icons-material';

interface HotelCardProps {
  name: string;
  address: string;
  rating: number;
  isEcoCertified?: boolean;
  distanceFromCenter: string;
  distanceFromLandmark: string;
  priceFrom: number;
  currency?: string;
  loyaltyPoints?: number;
  onShowMap?: () => void;
  onShowRooms?: () => void;
  onFavorite?: () => void;
  isFavorited?: boolean;
  isLoading?: boolean;
}

const HotelPageHeader: React.FC<HotelCardProps> = ({
  name,
  address,
  rating,
  isEcoCertified = false,
  distanceFromCenter,
  distanceFromLandmark,
  priceFrom,
  currency = 'EUR',
  loyaltyPoints,
  onShowMap,
  onShowRooms,
  onFavorite,
  isFavorited = false,
  isLoading = false,
}) => {
  const [isFavorite, setIsFavorite] = useState(isFavorited);
  const [isHovered, setIsHovered] = useState(false);

  const handleFavoriteClick = () => {
    setIsFavorite(!isFavorite);
    onFavorite?.();
  };

  return (
    <Box
      component="article"
      aria-label={`Hotel: ${name}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'stretch', md: 'center' },
        padding: { xs: '20px', sm: '24px', md: '28px 36px' },
        backgroundColor: '#fff',
        width: '100%',
        maxWidth: '1400px',
        gap: { xs: 3, md: 2 },
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <Box sx={{ flex: 1 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            mb: 1.5,
          }}
          role="img"
          aria-label={`${rating} star rating`}
        >
          {[...Array(rating)].map((_, i) => (
            <Star
              key={i}
              sx={{
                fontSize: { xs: 16, sm: 18 },
                color: '#FF8C00',
                transition: 'transform 0.2s ease',
                '&:hover': {
                  transform: 'scale(1.1)',
                },
              }}
            />
          ))}
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: { xs: 'flex-start', sm: 'center' },
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 1, sm: 1.5 },
            mb: 1.5,
          }}
        >
          <Typography
            variant="h5"
            component="h2"
            sx={{
              fontWeight: 600,
              fontSize: { xs: '22px', sm: '26px', md: '30px' },
              color: '#1a1a1a',
              lineHeight: 1.2,
              letterSpacing: '-0.01em',
            }}
          >
            {name}
          </Typography>
          {isEcoCertified && (
            <Tooltip title="This property is certified eco-friendly" arrow placement="top">
              <Chip
                label="Eco-certified"
                icon={
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      backgroundColor: '#4CAF50',
                      borderRadius: '50%',
                      ml: 1,
                      animation: 'pulse 2s ease-in-out infinite',
                      '@keyframes pulse': {
                        '0%, 100%': {
                          opacity: 1,
                        },
                        '50%': {
                          opacity: 0.6,
                        },
                      },
                    }}
                  />
                }
                sx={{
                  backgroundColor: '#E8F5E9',
                  color: '#2E7D32',
                  fontSize: { xs: '12px', sm: '13px' },
                  fontWeight: 600,
                  height: { xs: '26px', sm: '30px' },
                  transition: 'all 0.2s ease',
                  '& .MuiChip-label': {
                    px: 1.5,
                  },
                  '&:hover': {
                    backgroundColor: '#C8E6C9',
                    transform: 'scale(1.02)',
                  },
                }}
              />
            </Tooltip>
          )}
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1,
            mb: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: '14px', sm: '15px' },
              color: '#1a1a1a',
              fontWeight: 500,
              lineHeight: 1.5,
            }}
          >
            {address}
          </Typography>
          <Typography
            sx={{
              color: '#9e9e9e',
              fontSize: { xs: '14px', sm: '15px' },
              display: { xs: 'none', sm: 'block' },
            }}
          >
            •
          </Typography>
          <Typography
            component="button"
            onClick={e => {
              e.stopPropagation();
              onShowMap?.();
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onShowMap?.();
              }
            }}
            tabIndex={0}
            sx={{
              fontSize: { xs: '14px', sm: '15px' },
              color: '#1976D2',
              cursor: 'pointer',
              textDecoration: 'none',
              background: 'none',
              border: 'none',
              padding: 0,
              fontFamily: 'inherit',
              fontWeight: 500,
              transition: 'all 0.2s ease',
              position: 'relative',
              '&:hover': {
                color: '#1565C0',
              },
              '&:focus-visible': {
                outline: '2px solid #1976D2',
                outlineOffset: '2px',
                borderRadius: '2px',
              },
              '&::after': {
                content: '""',
                position: 'absolute',
                bottom: '-2px',
                left: 0,
                width: '0%',
                height: '2px',
                backgroundColor: '#1976D2',
                transition: 'width 0.2s ease',
              },
              '&:hover::after': {
                width: '100%',
              },
            }}
          >
            Show on the map
          </Typography>
        </Box>

        {/* <Typography
          sx={{
            fontSize: { xs: '13px', sm: '14px' },
            color: '#666',
            lineHeight: 1.6,
          }}
        >
          {distanceFromCenter} • {distanceFromLandmark}
        </Typography> */}
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: { xs: 2, sm: 2.5 },
        }}
      >
        <Box
          sx={{
            textAlign: { xs: 'left', sm: 'right' },
            order: { xs: 2, sm: 1 },
          }}
        >
          <Typography
            component="div"
            sx={{
              fontSize: { xs: '20px', sm: '22px', md: '24px' },
              fontWeight: 700,
              color: '#1a1a1a',
              mb: 0.5,
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
            }}
          >
            from {currency} {priceFrom.toLocaleString()}
          </Typography>
          {loyaltyPoints && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: { xs: 'flex-start', sm: 'flex-end' },
                gap: 0.5,
              }}
            >
              <Typography
                sx={{
                  fontSize: { xs: '13px', sm: '14px' },
                  color: '#616161',
                }}
              >
                You will get <strong style={{ color: '#1a1a1a' }}>{loyaltyPoints}</strong>
              </Typography>
              <Tooltip title="Loyalty points you'll earn from this booking" arrow>
                <IconButton
                  size="small"
                  aria-label="Loyalty points information"
                  sx={{
                    width: 20,
                    height: 20,
                    color: '#1976D2',
                    transition: 'transform 0.2s ease',
                    '&:hover': {
                      transform: 'scale(1.1)',
                      backgroundColor: 'rgba(25, 118, 210, 0.08)',
                    },
                    '&:focus-visible': {
                      outline: '2px solid #1976D2',
                      outlineOffset: '2px',
                    },
                  }}
                >
                  <Info sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Box>

        <Box
          sx={{
            display: 'flex',
            gap: 1.5,
            order: { xs: 1, sm: 2 },
          }}
        >
          <Tooltip title={isFavorite ? 'Remove from favorites' : 'Add to favorites'} arrow>
            <IconButton
              onClick={e => {
                e.stopPropagation();
                handleFavoriteClick();
              }}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              aria-pressed={isFavorite}
              sx={{
                width: { xs: 48, sm: 52 },
                height: { xs: 48, sm: 52 },
                border: '1.5px solid',
                borderColor: isFavorite ? '#ef5350' : '#e2e8f0',
                borderRadius: '10px',
                backgroundColor: isFavorite ? 'rgba(239, 83, 80, 0.04)' : '#ffffff',
                boxShadow: isFavorite ? 'none' : '0 1px 3px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  backgroundColor: isFavorite ? 'rgba(239, 83, 80, 0.08)' : '#f8fafc',
                  borderColor: isFavorite ? '#e53935' : '#cbd5e1',
                  transform: 'translateY(-2px)',
                  boxShadow: isFavorite ? '0 2px 8px rgba(239, 83, 80, 0.15)' : '0 4px 12px rgba(0, 0, 0, 0.08)',
                },
                '&:focus-visible': {
                  outline: '2px solid #1976D2',
                  outlineOffset: '2px',
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
              }}
            >
              {isFavorite ? (
                <Favorite
                  sx={{
                    fontSize: { xs: 22, sm: 24 },
                    color: '#ef5350',
                    animation: 'heartbeat 0.3s ease',
                    '@keyframes heartbeat': {
                      '0%, 100%': {
                        transform: 'scale(1)',
                      },
                      '50%': {
                        transform: 'scale(1.2)',
                      },
                    },
                  }}
                />
              ) : (
                <FavoriteBorder
                  sx={{
                    fontSize: { xs: 22, sm: 24 },
                    color: '#64748b',
                  }}
                />
              )}
            </IconButton>
          </Tooltip>

          <Button
            variant="contained"
            onClick={e => {
              e.stopPropagation();
              onShowRooms?.();
            }}
            aria-label="Show available rooms"
            disabled={isLoading}
            sx={{
              fontSize: { xs: '15px', sm: '16px' },
              background: '#3b82f6',
              color: '#ffffff',
              fontWeight: 600,
              textTransform: 'none',
              padding: { xs: '12px 28px', sm: '14px 36px' },
              borderRadius: '10px',
              boxShadow: '0 2px 8px rgba(59, 130, 246, 0.2)',
              flex: 1,
              minWidth: { xs: 'auto', sm: '160px' },
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                background: '#2563eb',
                boxShadow: '0 4px 16px rgba(59, 130, 246, 0.3)',
                transform: 'translateY(-2px)',
              },
              '&:active': {
                transform: 'translateY(0)',
              },
              '&:focus-visible': {
                outline: '2px solid #1976D2',
                outlineOffset: '2px',
              },
              '&.Mui-disabled': {
                backgroundColor: '#e0e0e0',
                color: '#9e9e9e',
              },
            }}
          >
            Show rooms
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default HotelPageHeader;
