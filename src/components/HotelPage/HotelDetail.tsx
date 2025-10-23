import React, { useEffect, useState } from 'react';
import { Box, Typography, Grid, Card, Button, Divider, Skeleton, Rating, useTheme, useMediaQuery, Tabs, Tab } from '@mui/material';
import { LocationOn } from '@mui/icons-material';
import { ApiRate, EnrichedApiHotel, Room } from '../../types/booking-api';
import HotelFacilities from './HotelFacilities';
import RoomSelection from './RoomSelection';
import HotelMedia from './HotelMedia';
import { getHotelDetailsResponse } from '../../types/responses';
import { useParams } from 'react-router-dom';
import { getHotelDetails } from '../../api/hotelApi';
import HotelMapPreview from './LocationMap';
import { HotelPageDto } from '../../types/hotelPageDto';
import { DescriptionItem, RoomOccupancyConfig } from '../../types/general';
import ImageGallery from './ImageGallery';
import HotelCard from './HotelPageHeader';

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
  guests: RoomOccupancyConfig;
}

const HotelDetail: React.FC<HotelDetailProps> = ({ onBack, onBook, checkIn, checkOut, guests }) => {
  const { hotelId } = useParams<{
    hotelId: string;
  }>();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [expandedRoom, setExpandedRoom] = useState<number | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | undefined>();
  const [hotel, setHotel] = useState<HotelPageDto>();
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

    const hid = Number(hotelId);
    if (Number.isNaN(hid) || !checkIn || !checkOut) return;

    let abort = false;
    setLoading(true);
    getHotelDetails({
      hid,
      checkin: checkIn,
      checkout: checkOut,
      guests,
    })
      .then(r => {
        if (abort) return;
        setHotel(r);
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
      }}
      p={1}
    >
      {/* Two-column layout */}
      <Grid container spacing={3}>
        {/* Hotel Media */}
        <Grid
          size={{ xs: 12, md: 12 }}
          sx={{ order: { xs: 1, md: 1, backgroundColor: theme.palette.background.paper, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' } }}
        >
          {hotel?.images && <ImageGallery rawImages={hotel.images} />}
          <HotelCard
            address={hotel.address}
            name={hotel.name ?? ''}
            rating={hotel.starRating}
            distanceFromCenter=""
            distanceFromLandmark=""
            priceFrom={parseInt(hotel.showPrice ?? '0')}
          />
        </Grid>

        {/* Map Preview */}
        <Grid size={{ xs: 12, md: 4 }} sx={{ order: { xs: 3, md: 2 } }}>
          <HotelMapPreview hotelName={hotel.name ?? ''} coordinates={[hotel.longitude, hotel.latitude]} />
        </Grid>

        {/* Hotel Name and Tabs - Always First in DOM (Mobile Priority) */}
        <Grid size={{ xs: 12, md: 12 }} sx={{ order: { xs: 2, md: 3 } }} mx={2}>
          {/* Description */}
          <Box mb={3}>
            {Array.isArray(hotel?.description) && hotel.description.length > 0 ? (
              hotel.description.map((d: DescriptionItem, index) => (
                <Box key={index} mb={2}>
                  {/* Title */}
                  <Typography variant="h6" color="text.primary" gutterBottom>
                    {d.title}
                  </Typography>

                  {/* Paragraphs */}
                  {d.paragraphs.map((p, pIndex) => (
                    <Typography key={pIndex} variant="body1" color="text.secondary" paragraph sx={{ lineHeight: 1.7 }}>
                      {p}
                    </Typography>
                  ))}
                </Box>
              ))
            ) : (
              <Typography variant="body1" color="text.secondary" paragraph sx={{ lineHeight: 1.7 }}>
                No description available for this hotel.
              </Typography>
            )}
          </Box>
        </Grid>

        {/* Right Column: Hotel Media */}

        <Grid size={{ xs: 12 }} sx={{ order: { xs: 4, md: 4 } }}>
          {/* Room Selection */}
          {/* <RoomSelection
            hotel={hotel}
            selectedRoom={selectedRoom}
            selectedRate={selectedRate}
            expandedRoom={expandedRoom}
            roomsInfo={roomsInfo}
            onRoomSelect={handleRoomSelect}
            onRateSelect={handleRateSelect}
            onExpandRoom={handleExpandRoom}
          /> */}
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
