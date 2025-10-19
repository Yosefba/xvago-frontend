import React from 'react';
import { Card, CardContent, Typography, Box, Button, useTheme, styled, Divider, Avatar } from '@mui/material';
import { categoryCodeToRating } from './utils';
import { StarIcon } from 'lucide-react';
import { Hotel, LocationOnOutlined } from '@mui/icons-material';
import { HotelListItem } from '../../types/responses';

interface HotelCardProps {
    hotel: HotelListItem;
    onClick: (code: number) => void;
}

const MutedCard = styled(Card)(({ theme }) => ({
    backgroundColor: theme.palette.background.paper,
    borderRadius: theme.shape.borderRadius,
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    transition: 'transform 0.15s ease-in-out',
    padding: 8,
    border: `1px solid ${theme.palette.divider}`,
    '&:hover': {
        boxShadow: '0 4px 12px rgba(0,0,0,0.09)',
    },
}));

/* ------------------------------------------------------------------- */
/* 3️⃣ Main component                                                    */
/* ------------------------------------------------------------------- */
const HotelCard: React.FC<HotelCardProps> = ({
    hotel,

    onClick,
}) => {
    const theme = useTheme();

    // Build star rating (muted grey stars)
    const stars = Array.from({ length: Number(categoryCodeToRating(hotel?.categoryCode!)) }, (_, i) => (
        <StarIcon key={i} style={{ fontSize: 16, color: theme.palette.grey[400] }} />
    ));

    // Render up to 4 amenity chips; show “+N more” if there are more
    const maxVisible = 4;

    const imageUrl = `https://photos.hotelbeds.com/giata/bigger/${hotel?.image?.path!}`;

    return (
        <MutedCard>
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: 'stretch',
                }}
                aria-label={`Open details for ${name}`}
            >
                {/* ------------------------------------------------------- */}
                {/* ① Image – fixed aspect, lazy loaded                     */}
                {/* ------------------------------------------------------- */}
                <Avatar
                    variant="rounded"
                    src={imageUrl}
                    sx={{
                        touchAction: 'auto',
                        width: { xs: '100%', sm: 300 },
                        height: { xs: '100%', sm: 300 },
                        aspectRatio: '1 / 1',
                        objectFit: 'cover',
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

                {/* ------------------------------------------------------- */}
                {/* ② Content                                               */}
                {/* ------------------------------------------------------- */}
                <CardContent
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        flexGrow: 1,
                        p: { sm: 2, xs: 1.5 },
                        '&:last-child': { pb: 2 },
                    }}
                >
                    {/* Top line – name + stars */}
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mb: 0.5,
                        }}
                    >
                        <Typography
                            variant="h6"
                            component="h2"
                            sx={{ fontWeight: 600, color: theme.palette.text.primary }}
                        >
                            {hotel?.name!}
                        </Typography>
                        <Box
                            sx={{
                                display: 'flex',
                                ml: 1,
                                border: theme => `2px solid ${theme.palette.divider}`,
                                borderRadius: 0.5,
                            }}
                        >
                            {stars.map((star, index) => (
                                <Box key={index} sx={{ mr: 0.5 }}>
                                    {star}
                                </Box>
                            ))}
                        </Box>
                    </Box>

                    {/* Address – secondary text */}
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5 }}>
                        <LocationOnOutlined
                            sx={{ mr: 0.5, fontSize: 'medium', color: theme => theme.palette.primary.dark }}
                        />
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.4 }}>
                            {`${hotel?.zoneName!}, ${hotel?.destinationName!}`}
                        </Typography>
                    </Box>

                    {/* Divider */}
                    <Divider sx={{ my: 0.5 }} />

                    {/* Rate */}
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'baseline',
                            mt: 'auto',
                            ml: 'auto',
                        }}
                    >
                        <Typography
                            variant="subtitle1"
                            sx={{
                                fontWeight: 600,
                                color: theme.palette.primary.main,
                                mr: 0.5,
                            }}
                        >
                            {hotel?.currency!} {Number(hotel?.minRate!).toLocaleString()}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            (min rate)
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            display: 'flex',
                            mt: 'auto',
                            ml: 'auto',
                        }}
                    >
                        <Button variant="contained" onClick={() => onClick(hotel.code)}>
                            Book
                        </Button>
                    </Box>

                    {/* Amenities */}
                    {/* <Stack direction="row" spacing={0.5} flexWrap="wrap">
            {visible.map(renderChip)}
            {extraCount > 0 && (
              <Chip
                size="small"
                label={`+${extraCount} more`}
                sx={{
                  backgroundColor: theme.palette.grey[100],
                  color: theme.palette.text.secondary,
                }}
              />
            )}
          </Stack> */}
                </CardContent>
            </Box>
        </MutedCard>
    );
};

export default HotelCard;
