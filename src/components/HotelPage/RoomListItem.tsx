import { Box, Button, CardMedia, Chip, Grid, Paper, Typography, useMediaQuery, useTheme } from '@mui/material';
import { EnrichedApiHotel, Room } from '../../types/booking-api';
import { memo } from 'react';
import { ChildCare, KingBed, People, Person, Wifi } from '@mui/icons-material';
import { formatCurrency, getRoomImage } from '../HotelCard/utils';

type Props = {
    room: Room;
    isSelected: boolean;
    onSelect: (room: Room) => void;
    roomsInfo?: Map<string, any>;
    hotel: EnrichedApiHotel;
};

export const RoomListItem = memo(function RoomListItem({ room, isSelected, onSelect, roomsInfo, hotel }: Props) {
    const theme = useTheme();
    const isSmDown = useMediaQuery(theme.breakpoints.down('sm'));

    // ---- Data -----------------------------------------------------------------
    const roomInfo = roomsInfo?.get(room.code);
    const description = roomInfo?.description?.toLowerCase?.() ?? '';
    const adults = room.rates.at(0)?.adults ?? 0;
    const children = room.rates.at(0)?.children ?? 0;
    const bestRate = room.rates?.reduce((a, b) => (Number(a.net) < Number(b.net) ? a : b));
    const bestPrice = bestRate ? Number(bestRate.net) : 0;

    const isAlmostSoldOut = !!room.rates?.[0]?.allotment && room.rates[0].allotment < 5;

    // ---- UI helpers -----------------------------------------------------------
    const imgSize = { xs: 72, sm: 80, md: 90 };
    const titleVariant = 'subtitle2';

    // ---- Event ----------------------------------------------------------------
    const handleSelect = () => onSelect(room);

    // ---- Render ---------------------------------------------------------------
    return (
        <Paper
            onClick={handleSelect}
            role="button"
            aria-selected={isSelected}
            aria-label={`Select ${room.name}`}
            tabIndex={0}
            sx={{
                display: 'flex',
                width: '100%',
                mb: 1,
                textAlign: 'left',
                borderWidth: 1,
                borderColor: isSelected ? 'primary.main' : 'divider',
                backgroundColor: isSelected ? 'action.hover' : 'background.paper',
                transition: 'border-color 0.2s, background-color 0.2s',
                '&:hover, &:focus-visible': {
                    borderColor: 'primary.main',
                    backgroundColor: 'action.hover',
                    outline: 'none',
                },
                // Ensure a decent tap‑target
                minHeight: 110,
            }}
        >
            {/* ----------------------------------------------------- Image ------------------------------------------------------ */}
            <CardMedia
                component="img"
                src={getRoomImage(hotel, room)}
                alt={room.name}
                sx={{
                    width: imgSize,
                    borderRadius: 1,
                    flexShrink: 0,
                    objectFit: 'cover',
                    // Skeleton fallback while image loads
                    backgroundColor: 'background.default',
                    m: 0.5,
                }}
            />

            {/* ----------------------------------------------------- Content ---------------------------------------------------- */}
            <Box
                flexGrow={1}
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    minWidth: 0,
                    ml: 1,
                    p: 1,
                    gap: 0.75,
                    overflow: 'hidden',
                }}
            >
                {/* ---- Top Row: Title + Guest Info + Sold-out Badge ---- */}
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                    {/* Left Column: Title and Guest Info */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                            variant={titleVariant}
                            fontWeight={600}
                            sx={{ textTransform: 'capitalize', mb: 0.5 }}
                        >
                            {room.name}
                        </Typography>
                        
                        {/* Guest Information */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <Person sx={{ fontSize: 14, color: 'text.secondary' }} />
                                <Typography variant="caption" color="text.secondary">
                                    {adults} {adults === 1 ? 'Adult' : 'Adults'}
                                </Typography>
                            </Box>
                            {children > 0 && (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <ChildCare sx={{ fontSize: 14, color: 'text.secondary' }} />
                                    <Typography variant="caption" color="text.secondary">
                                        {children} {children === 1 ? 'Child' : 'Children'}
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    </Box>

                    {/* Right Column: Sold-out Badge */}
                    {isAlmostSoldOut && (
                        <Chip
                            label="Few left"
                            size="small"
                            color="error"
                            variant="filled"
                            sx={{
                                height: 20,
                                fontSize: 11,
                                fontWeight: 600,
                                flexShrink: 0,
                                // Pulse only when motion is allowed
                                '@media (prefers-reduced-motion: no-preference)': {
                                    animation: 'pulse 1.6s infinite',
                                },
                                '@keyframes pulse': {
                                    '0%': { transform: 'scale(1)' },
                                    '50%': { transform: 'scale(1.07)' },
                                    '100%': { transform: 'scale(1)' },
                                },
                            }}
                        />
                    )}
                </Box>

                {/* ---- Middle Row: Description ---- */}
                {description && (
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                        {description}
                    </Typography>
                )}

                {/* ---- Bottom Row: Price + CTA ---- */}
                <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-end',
                    mt: 'auto'
                }}>
                    {/* Price */}
                    <Typography variant="caption" color="primary" sx={{ fontWeight: 500 }}>
                        {formatCurrency(bestPrice, hotel.currency)}
                    </Typography>
                    
                    {/* CTA */}
                    <Button
                        variant={isSelected ? 'contained' : 'outlined'}
                        size="small"
                        color="primary"
                        sx={{
                            px: 1,
                            minWidth: 70,
                            height: 28,
                            fontWeight: 600,
                            fontSize: 11,
                            textTransform: 'none',
                        }}
                    >
                        {isSelected ? 'Selected' : 'Select'}
                    </Button>
                </Box>
            </Box>
        </Paper>
    );
});
