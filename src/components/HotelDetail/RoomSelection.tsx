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
import { getRoomImage } from '../HotelCard/utils';

interface RoomSelectionProps {
    hotel: EnrichedApiHotel;
    selectedRoom: Room | undefined;
    selectedRate: ApiRate | undefined;
    expandedRoom: number | null; // no longer used – kept for backward‑compatibility
    roomsInfo: Map<string, { description: string }> | undefined;
    onRoomSelect: (room: Room) => void;
    onRateSelect: (rate: ApiRate) => void;
    onExpandRoom: (roomId: number) => void; // kept but not used in the new UI
}

/* ------------------------------------------------------------------ */
/* Main component – memoised to avoid needless re‑renders. */
const RoomSelection: React.FC<RoomSelectionProps> = memo(
    ({ hotel, selectedRoom, selectedRate, roomsInfo, onRoomSelect, onRateSelect }) => {
        const theme = useTheme();
        const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
        const ratesRef = useRef<HTMLDivElement>(null);
        console.log(selectedRoom);
        useEffect(() => {
            if (selectedRoom && ratesRef.current) {
                ratesRef.current.scrollIntoView({ behavior: 'smooth' });
            }
        }, [selectedRoom]);

        return (
            <Box p={{ xs: 1, md: 3 }} sx={{ border: { sm: 'none', md: `1px solid ${theme.palette.divider}` } }}>
                <Box m={1}>
                    <Typography variant="h5" fontWeight="bold" gutterBottom>
                        Choose Your Room
                    </Typography>
                    {/* More action-oriented title */}
                    <Typography variant="body1" color="text.secondary">
                        {hotel.rooms.length} options available for your dates.
                    </Typography>
                    {/* Sets expectation */}
                </Box>

                <Grid container spacing={3}>
                    {/* Left Column - Room List */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <List dense sx={{ backgroundColor: t => t.palette.background.paper }}>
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
                    </Grid>

                    {/* Right Column - Details & Rates */}
                    <Grid size={{ xs: 12, md: 8 }}>
                        {selectedRoom ? (
                            <Card variant="outlined" sx={{ display: 'flex', flexDirection: 'column', mb: 2 }}>
                                <CardHeader
                                    ref={ratesRef}
                                    title={
                                        <Typography variant="h5" sx={{ textTransform: 'capitalize' }} fontWeight={600}>
                                            {selectedRoom.name}
                                        </Typography>
                                    }
                                    subheader={roomsInfo?.get(selectedRoom.code)?.description}
                                   
                                />
                                <CardContent sx={{ flexGrow: 1, p: 0, height: 'auto', pb: '0px !important' }}>
                                    <Box display="flex" flexDirection={isMobile ? 'column' : 'row'} mx={{xs: 0, md: 1}}>
                                        <CardMedia
                                            component="img"
                                            src={getRoomImage(hotel, selectedRoom)}
                                            alt={selectedRoom.name}
                                            sx={{
                                                width: isMobile ? '100%' : 320,
                                                height: isMobile ? 200 : 320,
                                                borderRadius: {xs: 0, md: 2},
                                                objectFit: 'cover',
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
                                    <Divider sx={{ m: 2 }} />
                                    <Typography variant="subtitle1" fontWeight="600" gutterBottom px={1}>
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
