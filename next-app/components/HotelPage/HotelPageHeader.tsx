'use client';

import { useState } from 'react';
import { Box, Typography, Chip, IconButton, Button, Tooltip, Skeleton } from '@mui/material';
import { Star, Info } from '@mui/icons-material';

interface HotelCardProps {
  name: string;
  address: string;
  rating: number;
  isEcoCertified?: boolean;
  distanceFromCenter: string;
  distanceFromLandmark: string;
  priceFrom: number | null;
  currency?: string;
  loyaltyPoints?: number;
  onShowMap?: () => void;
  onShowRooms?: () => void;
  isLoading?: boolean;
  isPriceLoading?: boolean;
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
  isLoading = false,
  isPriceLoading = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const getCurrencySymbol = (currencyCode: string) => {
    const symbols: Record<string, string> = {
      EUR: '€',
      USD: '$',
      GBP: '£',
      JPY: '¥',
      CHF: 'CHF',
      CAD: 'CA$',
      AUD: 'A$',
    };
    return symbols[currencyCode] || currencyCode;
  };

  const formatPrice = (price: number, currencyCode: string) => {
    const symbol = getCurrencySymbol(currencyCode);
    const formattedNumber = price.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    return { symbol, formattedNumber };
  };

  return (
    <Box
      component="article"
      aria-label={`Hotel: ${name}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      sx={{
        position: 'relative',
        borderRadius: { xs: 6, md: 3 },
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'stretch', md: 'center' },
        padding: { xs: '24px 20px', sm: '28px 24px', md: '32px 40px' },
        borderColor: 'divider',
        width: '100%',
        maxWidth: '1400px',
        gap: { xs: 3.5, md: 3 },
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        mt: { xs: -2.5, md: 2 },
        backgroundColor: t => t.palette.background.paper,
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
              color: 'primary.main',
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
                color: 'primary.main',
              },
              '&:focus-visible': {
                outline: '2px solid primary.main',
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
                backgroundColor: 'primary.main',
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
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: { xs: 'flex-start', md: 'flex-end' }, gap: 2 }}>
        {priceFrom && !isPriceLoading && (
          <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
              }}
            >
              From
            </Typography>
            <Typography
              component="span"
              variant="h4"
              color="primary.main"
              sx={{
                fontWeight: 700,
              }}
            >
              {formatPrice(priceFrom, currency).symbol}
            </Typography>
            <Typography
              component="span"
              variant="h4"
              color="primary.main"
              sx={{
                fontWeight: 700,
              }}
            >
              {formatPrice(priceFrom, currency).formattedNumber}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
              }}
            >
              per night
            </Typography>
          </Box>
        )}
        {onShowRooms && (
          <Button variant="contained" size="large" onClick={onShowRooms} sx={{ minWidth: 180 }}>
            View Rooms
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default HotelPageHeader;
