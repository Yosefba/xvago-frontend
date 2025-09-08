import React, { memo, useCallback, useEffect, useRef } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    CardMedia,
    Divider,
    List,
    useTheme,
    useMediaQuery,
    Grid,
    CardHeader,
    Button,
} from '@mui/material';
import { CheckCircle, KingBed, People, LocalOffer, InfoOutlined } from '@mui/icons-material';
import { Room, ApiRate, EnrichedApiHotel } from '../../types/booking-api';
import RateSelectionList from './RateSelectionList';
import { RoomListItem } from './RoomListItem';

interface RoomSelectionProps {
    hotel: EnrichedApiHotel;
    selectedRoom: Room | undefined;
    selectedRate: ApiRate | undefined;
    expandedRoom: number | null; // no longer used – kept for backward‑compatibility
    roomsInfo: Map<string, { description: string }> | undefined;
    onRoomSelect: (room: Room) => void;
    onRateSelect: (rate: ApiRate) => void;
    onExpandRoom: (roomId: number) => void; // kept but not used in the new UI
    formatCurrency: (amount: number, currency: string) => string;
}

/* ------------------------------------------------------------------ */
/* Helper – builds the full image URL (with fallback). */
export const getRoomImage = (hotel: EnrichedApiHotel, room: Room) => {
    const img = hotel.images?.find((i: any) => i.roomCode === room.code);
    if (!img?.path) return ''; // you could point to a placeholder asset here
    return `https://photos.hotelbeds.com/giata/bigger/${img.path}`;
};

/* ------------------------------------------------------------------ */
/* Main component – memoised to avoid needless re‑renders. */
const RoomSelection: React.FC<RoomSelectionProps> = memo(
    ({ hotel, selectedRoom, selectedRate, roomsInfo, onRoomSelect, onRateSelect }) => {
        const theme = useTheme();
        const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
        const ratesRef = useRef<HTMLDivElement>();
        console.log(selectedRoom)
        useEffect(() => {
            if (selectedRoom && ratesRef.current) {
                ratesRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        }, [selectedRoom, isMobile]);

        return (
            <Box p={isMobile ? 2 : 3} sx={{ border: theme => `1px solid ${theme.palette.divider}` }}>
                <Box mb={3}>
                    <Typography variant="h5" fontWeight="bold" gutterBottom>
                        Choose Your Room
                    </Typography>{' '}
                    {/* More action-oriented title */}
                    <Typography variant="body1" color="text.secondary">
                        {hotel.rooms.length} options available for your dates.
                    </Typography>{' '}
                    {/* Sets expectation */}
                </Box>

                <Grid container spacing={isMobile ? 2 : 3}>
                    {/* Left Column - Room List */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Card
                            sx={{
                                overflow: 'auto',
                                display: 'flex',
                                flexDirection: 'column',
                                boxShadow: 'none',
                            }}
                        >
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ p: 2, pb: 1 }}>
                                Rooms ({hotel.rooms.length})
                            </Typography>
                            <Box sx={{ overflowY: 'auto', flexGrow: 1 }}>
                                <List dense>
                                    {hotel.rooms.map(room => (
                                        <RoomListItem
                                            key={room.id}
                                            room={room}
                                            isSelected={selectedRoom?.code === room?.code!}
                                            onSelect={() => onRoomSelect(room)}
                                            roomsInfo={roomsInfo}
                                            hotel={hotel}
                                        />
                                    ))}
                                </List>
                            </Box>
                        </Card>
                    </Grid>

                    {/* Right Column - Details & Rates */}
                    <Grid size={{ xs: 12, md: 8 }}>
                        {selectedRoom ? (
                            <Card variant="outlined" sx={{ display: 'flex', flexDirection: 'column' }}>
                                <CardHeader
                                    ref={ratesRef}
                                    title={
                                        <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>
                                            {selectedRoom.name}
                                        </Typography>
                                    }
                                    subheader={roomsInfo?.get(selectedRoom.code)?.description}
                                />
                                <CardContent sx={{ flexGrow: 1, pt: 0, height: 'auto' }}>
                                    <Box display="flex" flexDirection={isMobile ? 'column' : 'row'} mb={2}>
                                        <CardMedia
                                            component="img"
                                            src={getRoomImage(hotel, selectedRoom)}
                                            alt={selectedRoom.name}
                                            sx={{
                                                width: isMobile ? '100%' : 200,
                                                height: isMobile ? 150 : 'auto',
                                                borderRadius: 1,
                                                objectFit: 'cover',
                                                mr: isMobile ? 0 : 2,
                                                mb: isMobile ? 1 : 0,
                                            }}
                                        />
                                        <Box flexGrow={1}>
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                sx={{ textTransform: 'capitalize', mt: 0.5 }}
                                            >
                                                {roomsInfo?.get(selectedRoom.code)?.description}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Divider sx={{ my: 2 }} />
                                    <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
                                        Choose Your Rate
                                    </Typography>
                                    <RateSelectionList
                                        currency={hotel.currency}
                                        onRateSelect={onRateSelect}
                                        rates={selectedRoom.rates}
                                        selectedRate={selectedRate}
                                    />
                                </CardContent>
                            </Card>
                        ) : (
                            <Card
                                variant="outlined"
                                sx={{
                                    textAlign: 'center',
                                    p: 4,
                                    height: isMobile ? 'auto' : '80vh',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Box>
                                    <InfoOutlined sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                                    <Typography variant="h6" gutterBottom>
                                        Explore Your Options
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" paragraph>
                                        Select a room from the list to view its details, rates, and availability.
                                    </Typography>
                                    {/* Optional: Add a button that programmatically selects a recommended room */}
                                    <Button variant="outlined" onClick={() => onRoomSelect(hotel.rooms[0])}>
                                        Show Me a Recommended Room
                                    </Button>
                                </Box>
                            </Card>
                        )}
                    </Grid>
                </Grid>
            </Box>
        );
    },
);

export default RoomSelection;
