import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    Card,
    Button,
    Divider,
    Skeleton,
    Rating,
    useTheme,
    useMediaQuery,
    Tabs,
    Tab,
} from '@mui/material';
import { LocationOn } from '@mui/icons-material';
import { categoryCodeToRating } from '../HotelCard/utils';
import { ApiRate, EnrichedApiHotel, Room } from '../../types/booking-api';
import HotelFacilities from './HotelFacilities';
import RoomSelection from './RoomSelection';
import HotelMedia from './HotelMedia';
import { getHotelDetailsResponse } from '../../types/responses';
import { useParams } from 'react-router-dom';
import { getHotelDetails } from '../../api/hotelApi';
import HotelMapPreview from './LocationMap';

export const formatCurrency = (amount: number, currency: string): string => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

interface FacilityInfo {
    facilities: Array<{
        facilityName: string;
        facilityCode: string;
        facility: object;
        // other relevant fields from elem
    }>;
}

interface HotelDetailProps {
    onBack?: () => void;
    onBook?: (rate: ApiRate) => void;
    loading?: boolean;
    checkIn: string;
    checkOut: string;
}

const HotelDetail: React.FC<HotelDetailProps> = ({ onBack, onBook, checkIn, checkOut }) => {
    const { hotelId } = useParams<{
        hotelId: string;
    }>();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const [expandedRoom, setExpandedRoom] = useState<number | null>(null);
    const [selectedRoom, setSelectedRoom] = useState<Room | undefined>();
    const [hotel, setHotel] = useState<EnrichedApiHotel | undefined>();
    const [roomsInfo, setRoomsInfo] = useState<Map<string, { description: string }>>();
    const [facilitiesInfo, setFacilitiesInfo] = useState<Map<string, FacilityInfo>>();
    const [loading, setLoading] = useState(false);
    const [selectedRate, setSelectedRate] = useState<ApiRate | undefined>();
    const [value, setValue] = useState<number>();
    useEffect(() => {
        if (!hotelId) {
            setHotel(undefined);
            return;
        }

        const hotelCode = Number(hotelId);
        if (Number.isNaN(hotelCode) || !checkIn || !checkOut) return;

        let abort = false;
        setLoading(true);
        getHotelDetails({
            hotelCode,
            checkIn: checkIn,
            checkOut: checkOut,
        })
            .then(r => {
                if (abort) return;
                setHotel(r.hotel);
                // setRoomsInfo(r.roomsInfo as any)
                setFacilitiesInfo(r.facilitiesInfo as any);
            })
            .catch(err => console.error('fetch hotel details', err))
            .finally(() => !abort && setLoading(false));

        return () => {
            abort = true;
        };
    }, [hotelId, checkIn, checkOut]);

    if (loading || !hotel) {
        console.log(loading, hotel);
        return <HotelDetailSkeleton />;
    }

    const handleRoomSelect = (room: Room) => {
        setSelectedRoom(room);
        setSelectedRate(room.rates[0]);
        setExpandedRoom(room.id);
    };

    const handleRateSelect = (rate: ApiRate) => {
        setSelectedRate(rate);
    };

    const handleExpandRoom = (roomId: number) => {
        setExpandedRoom(expandedRoom === roomId ? null : roomId);
    };

    const handleBooking = () => {
        if (selectedRate) {
            // Pass selected rate info to booking callback
            onBook?.(selectedRate);
        }
    };
    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };

    function a11yProps(index: number) {
        return {
            id: `simple-tab-${index}`,
            'aria-controls': `simple-tabpanel-${index}`,
        };
    }

    return (
        <Box
            sx={{
                color: 'text.primary',
                borderRadius: 1,
                p: isMobile ? 1 : 2,
            }}
        >
            {/* Two-column layout */}
            <Grid container spacing={3}>
              {/* Hotel Media */}
                <Grid size={{ xs: 12, md: 8 }} sx={{ order: { xs: 1, md: 1 } }}>
                    <HotelMedia hotel={hotel} />
                </Grid>

                {/* Map Preview */}
                <Grid size={{ xs: 12, md: 4 }} sx={{ order: { xs: 3, md: 2 } }}>
                    <HotelMapPreview
                        hotelName={hotel.name}
                        coordinates={[parseFloat(hotel.longitude), parseFloat(hotel.latitude)]}
                    />
                </Grid>

                {/* Hotel Name and Tabs - Always First in DOM (Mobile Priority) */}
                <Grid size={{ xs: 12, md: 12 }} sx={{ order: { xs: 2, md: 3 } }}>
                    {/* Hotel Name and Rating */}
                    <Box mb={2}>
                        <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
                            {hotel?.name}
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1} mb={2}>
                            <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary">
                                {hotel?.address?.content}
                            </Typography>
                            <Rating
                                value={categoryCodeToRating(hotel?.categoryCode)}
                                precision={0.5}
                                readOnly
                                size="small"
                            />

                        </Box>
                    </Box>

                    <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                        <Tabs
                            value={value}
                            orientation="horizontal"
                            onChange={handleChange}
                            aria-label="basic tabs example"
                        >
                            <Tab label="Item One" {...a11yProps(0)} />
                            <Tab label="Item Two" {...a11yProps(1)} />
                            <Tab label="Item Three" {...a11yProps(2)} />
                        </Tabs>
                    </Box>

                    {/* Description */}
                    <Box mb={3}>
                        <Typography variant="h6" fontWeight="bold" mb={1}>
                            About this hotel
                        </Typography>
                        <Typography variant="body1" color="text.secondary" paragraph sx={{ lineHeight: 1.7 }}>
                            {hotel?.description?.content || 'No description available for this hotel.'}
                        </Typography>
                    </Box>
                </Grid>

                

                

                {/* Right Column: Hotel Media */}

                <Grid size={{ xs: 12 }} sx={{ order: { xs: 4, md: 4 } }}>
                    {/* Room Selection */}
                    <RoomSelection
                        hotel={hotel}
                        selectedRoom={selectedRoom}
                        selectedRate={selectedRate}
                        expandedRoom={expandedRoom}
                        roomsInfo={roomsInfo}
                        onRoomSelect={handleRoomSelect}
                        onRateSelect={handleRateSelect}
                        onExpandRoom={handleExpandRoom}
                        formatCurrency={formatCurrency}
                    />
                </Grid>
            </Grid>
        </Box>
    );
};

// Skeleton loader for better UX
const HotelDetailSkeleton: React.FC = () => (
    <Box sx={{ py: 2 }}>
        <Box display="flex" alignItems="center" mb={2}>
            <Skeleton variant="circular" width={40} height={40} />
            <Skeleton width={150} height={30} sx={{ ml: 1 }} />
        </Box>

        <Skeleton variant="text" width="60%" height={40} />
        <Skeleton variant="text" width="40%" height={20} />

        <Grid container spacing={3} mt={2}>
            <Grid size={{ xs: 12, md: 7 }}>
                <Skeleton variant="rectangular" height={400} />
                <Box display="flex" gap={1} mt={1}>
                    {[1, 2, 3, 4].map(i => (
                        <Skeleton key={i} variant="rectangular" width={80} height={80} />
                    ))}
                </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
                <Skeleton variant="rectangular" height={300} />
            </Grid>
            <Grid size={{ xs: 12 }}>
                <Skeleton variant="text" width="30%" height={30} />
                <Skeleton variant="text" height={100} />
            </Grid>
        </Grid>
    </Box>
);

export default HotelDetail;
