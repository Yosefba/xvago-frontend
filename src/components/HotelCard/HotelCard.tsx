import React from 'react';
import { Card, CardMedia, CardContent, Typography, Rating, Box, Chip, Button } from '@mui/material';
import { categoryCodeToRating } from './utils';
import { StarIcon } from 'lucide-react';

interface HotelCardProps {
    name: string;
    image: string;
    categoryCode: string;
    minRate: string;
    amenities: string[];
    currency: string;
    onClick: () => void;
}

const HotelCard: React.FC<HotelCardProps> = ({ name, image, categoryCode, minRate, amenities, currency, onClick }) => {
    const rating = categoryCodeToRating(categoryCode);

    return (
        <Card
            sx={{
                maxWidth: '100%',
                borderRadius: 4,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: 'none',
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                height: '100%',
                overflow: 'hidden',
                background: 'linear-gradient(145deg, #ffffff 0%, #fafafa 100%)',
                border: theme => `1px solid ${theme.palette.divider}`
            }}
            onClick={onClick}
        >
            {/* Image Section */}
            <Box
                sx={{
                    position: 'relative',
                    minWidth: { md: 280 },
                    width: { md: 280 },
                    overflow: 'hidden',
                }}
            >
                <CardMedia
                    component="img"
                    image={`https://photos.hotelbeds.com/giata/${image}`}
                    alt={name}
                    sx={{
                        height: { xs: 220, md: '100%' },
                        width: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.5s ease',
                        '&:hover': {
                            transform: 'scale(1.05)',
                        },
                    }}
                />
                <Box
                    sx={{
                        position: 'absolute',
                        top: 16,
                        right: 16,
                        backgroundColor: 'rgba(0,0,0,0.6)',
                        color: 'common.white',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 2,
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                    }}
                >
                    <StarIcon />
                    {rating}
                </Box>
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '50%',
                        background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 100%)',
                        display: 'flex',
                        alignItems: 'flex-end',
                        p: 2.5,
                    }}
                >
                    <Typography
                        variant="h5"
                        component="h2"
                        sx={{
                            fontWeight: 800,
                            color: 'common.white',
                            lineHeight: 1.2,
                            textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                            maxWidth: '100%',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }}
                    >
                        {name}
                    </Typography>
                </Box>
            </Box>

            {/* Content Section */}
            <CardContent
                sx={{
                    flexGrow: 1,
                    p: 3,
                    pt: 2.5,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                }}
            >
                {/* Price and Rating */}
                <Box>
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            mb: 2.5,
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Rating
                                value={rating}
                                precision={0.5}
                                readOnly
                                size="medium"
                                sx={{
                                    color: '#FFD700',
                                    '& .MuiRating-iconFilled': {
                                        textShadow: '0 1px 2px rgba(0,0,0,0.2)',
                                    },
                                }}
                            />
                        </Box>

                        <Box sx={{ textAlign: 'right' }}>
                            <Typography
                                variant="h4"
                                sx={{
                                    fontWeight: 800,
                                    color: 'primary.main',
                                    lineHeight: 1,
                                }}
                            >
                                {minRate} {currency}
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{
                                    color: 'text.secondary',
                                    mt: 0.5,
                                }}
                            >
                                per night
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                {/* CTA Button */}
                <Button
                    variant="contained"
                    fullWidth
                    sx={{
                        mt: 3,
                        py: 1.5,
                        fontWeight: 600,
                        fontSize: '0.95rem',
                        borderRadius: 2,
                        boxShadow: '0 4px 12px rgba(0, 118, 255, 0.2)',
                        '&:hover': {
                            boxShadow: '0 6px 16px rgba(0, 118, 255, 0.3)',
                            transform: 'translateY(-2px)',
                        },
                        transition: 'all 0.2s ease',
                    }}
                >
                    View Deal
                </Button>
            </CardContent>
        </Card>
    );
};

export default HotelCard;
