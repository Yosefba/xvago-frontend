import React from 'react';
import { Card, CardContent, Typography, Box, Button, useTheme, styled, Divider, Avatar } from '@mui/material';
import { MapPin, Star } from 'lucide-react';
import { Hotel, LocationOnOutlined } from '@mui/icons-material';
import { HotelListItem } from '../../types/responses';
import { HotelDto } from '../../types/searchResultDto';

interface HotelCardProps {
  hotel: HotelDto;
  onClick: (code: number) => void;
}

const MutedCard = styled(Card)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
  transition: 'transform 0.15s ease-in-out',
  border: `1px solid ${theme.palette.divider}`,
  '&:hover': {
    boxShadow: '0 4px 12px rgba(0,0,0,0.09)',
  },
}));

const HotelCard: React.FC<HotelCardProps> = ({ hotel, onClick }) => {
  const theme = useTheme();

  // Build star rating (muted grey stars)
  const stars = hotel.starRating;

  const imageUrl = hotel.images.at(0)?.replace('{size}', '640x400') ?? '';

  return (
    <MutedCard sx={{ height: { md: 240 } }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: 'stretch',
        }}
        aria-label={`Open details for ${name}`}
      >
        <Avatar
          variant="rounded"
          src={imageUrl}
          sx={{
            touchAction: 'auto',
            width: { xs: '100%', sm: 300 },
            height: { xs: 200, sm: 240 }, // Fixed height for consistent aspect ratio
            objectFit: 'cover',
            borderRadius: 0,
          }}
        >
          <Hotel
            sx={{
              position: 'absolute',
              width: 30,
              height: 30,
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: 'white',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              borderRadius: '50%',
              padding: '4px',
            }}
          />
        </Avatar>

        <CardContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            px: { xs: 2 },
            py: { xs: 2 },
            gap: 0.5,
          }}
        >
          {/* Top line – name + stars */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 1,
            }}
          >
            <Typography
              variant="h6"
              component="h2"
              sx={{
                fontWeight: 600,
                color: theme.palette.text.primary,
                fontSize: 'clamp(19px, 17px + 0.25vw, 20px)',
                lineHeight: 1.3,
                flex: 1,
              }}
            >
              {hotel?.name!}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                px: 0.5,
                pb: 0.25,
                pt: 0.2,
                alignItems: 'center',
                border: theme => `2px solid rgba(204, 121, 62, 1)`,
                borderRadius: 2.5,
                flexShrink: 0,
              }}
            >
              {Array.from({ length: stars }).map((_, index) => (
                <Box key={index} sx={{ mr: 0.25 }}>
                  <Star fill="rgb(181, 76, 1)" color="rgb(181, 76, 1)" size={12} />
                </Box>
              ))}
            </Box>
          </Box>

          {/* Address – secondary text */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 0.5,
            }}
          >
            <MapPin size={14} fill={theme.palette.primary.light} />
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.1 }}>
              {`${hotel.address}`}
            </Typography>
          </Box>

          {/* Price and CTA section */}
          <Box sx={{ mt: 'auto', pt: 1.5 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                border: `1px solid ${theme.palette.divider}`,
                p: 2,
                borderRadius: 1,
                mb: 2,
              }}
            >
              {/* Rate */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                }}
              >
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 600,
                    color: theme.palette.text.primary,
                    fontSize: 'clamp(18px, 16px + 0.25vw, 19px)',
                  }}
                >
                  {hotel?.showCurrency} {parseInt(hotel?.showPrice).toLocaleString()}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  for 2 nights for 2 guests
                </Typography>
              </Box>
            </Box>

            {/* Button */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
              }}
            >
              <Button variant="contained" onClick={() => onClick(hotel.hid)}>
                Show details
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Box>
    </MutedCard>
  );
};

export default HotelCard;
