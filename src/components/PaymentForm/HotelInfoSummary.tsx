import React from 'react';
import { Box, Typography, Paper, Rating } from '@mui/material';
import { LocationOn } from '@mui/icons-material';

interface HotelInfoSummaryProps {
  hotel: {
    name: string;
    address: string;
    starRating: number;
    image: string;
  };
}

export const HotelInfoSummary: React.FC<HotelInfoSummaryProps> = ({ hotel }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 3 },
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'white',
      }}
    >
      <Typography
        variant="subtitle2"
        sx={{
          mb: 2,
          fontSize: '0.875rem',
          fontWeight: 600,
          color: 'text.secondary',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}
      >
        Hotel Information
      </Typography>

      <Box sx={{ display: 'flex', gap: 2 }}>
        {/* Hotel Image */}
        {hotel.image && (
          <Box
            sx={{
              width: { xs: 100, sm: 120 },
              height: { xs: 100, sm: 120 },
              flexShrink: 0,
              borderRadius: 2,
              overflow: 'hidden',
              backgroundColor: 'grey.100',
            }}
          >
            <img
              src={hotel.image.replace('{size}', 'x500')}
              alt={hotel.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </Box>
        )}

        {/* Hotel Details */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="h6"
            sx={{
              fontSize: { xs: '1rem', sm: '1.125rem' },
              fontWeight: 600,
              color: 'text.primary',
              mb: 0.5,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {hotel.name}
          </Typography>

          {/* Star Rating */}
          {hotel.starRating > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <Rating
                value={hotel.starRating}
                readOnly
                precision={0.5}
                size="small"
                sx={{
                  color: '#faaf00',
                }}
              />
              <Typography
                variant="body2"
                sx={{
                  ml: 0.5,
                  fontSize: '0.875rem',
                  color: 'text.secondary',
                }}
              >
                ({hotel.starRating})
              </Typography>
            </Box>
          )}

          {/* Address */}
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}>
            <LocationOn
              sx={{
                fontSize: '1rem',
                color: 'text.secondary',
                mt: 0.25,
                flexShrink: 0,
              }}
            />
            <Typography
              variant="body2"
              sx={{
                fontSize: '0.875rem',
                color: 'text.secondary',
                lineHeight: 1.5,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {hotel.address}
            </Typography>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};
