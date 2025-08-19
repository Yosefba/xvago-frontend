import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  Card, 
  CardMedia, 
  Button, 
  Chip, 
  Divider, 
  IconButton,
  Skeleton,
  Rating,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Collapse,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  ArrowBack,
  LocationOn,
  Wifi,
  LocalParking,
  Pool,
  Restaurant,
  FitnessCenter,
  AcUnit,
  LocalCafe,
  RoomService,
  Star,
  ExpandMore,
  ExpandLess,
  CheckCircle
} from '@mui/icons-material';
import { categoryCodeToRating } from '../HotelCard/utils';
import { ApiRate, EnrichedApiHotel, Room } from '../../types/booking-api';

interface Amenity {
  name: string;
  icon: React.ReactNode;
}

interface HotelDetailProps {
  hotel: EnrichedApiHotel;
  onBack?: () => void;
  onBook?: (rate: ApiRate) => void;
  loading?: boolean;
}

const amenityIcons: Record<string, React.ReactNode> = {
  wifi: <Wifi />,
  parking: <LocalParking />,
  pool: <Pool />,
  restaurant: <Restaurant />,
  fitness: <FitnessCenter />,
  ac: <AcUnit />,
  breakfast: <LocalCafe />,
  roomService: <RoomService />
};

const HotelDetail: React.FC<HotelDetailProps> = ({ 
  hotel, 
  onBack, 
  onBook,
  loading = false 
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [selectedRoom, setSelectedRoom] = useState<Room>();
  const [selectedRate, setSelectedRate] = useState<ApiRate>();
  const [expandedRoom, setExpandedRoom] = useState<number | null>(null);

  if (loading) {
    return <HotelDetailSkeleton />;
  }

  const getAmenityIcon = (amenityName: string): React.ReactNode => {
    const key = Object.keys(amenityIcons).find(key => 
      amenityName.toLowerCase().includes(key)
    );
    return key ? amenityIcons[key] : <Star />;
  };

  const formatCurrency = (amount: number, currency: string): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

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

  return (
    <Box sx={{ 
      p: 2,
      color: 'text.primary',
      bgcolor: 'background.default',
      borderRadius: 1
    }}>
      {/* Header with back button */}
      {onBack && (
        <Box display="flex" alignItems="center" mb={2}>
          <IconButton 
            onClick={onBack} 
            sx={{ mr: 1 }}
            size="small"
            aria-label="Back to hotel list"
          >
            <ArrowBack />
          </IconButton>
          <Typography variant="h6" component="h2" fontWeight="medium">
            Back to results
          </Typography>
        </Box>
      )}

      {/* Hotel Name and Rating */}
      <Box mb={3}>
        <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
          {hotel.name}
        </Typography>
        <Box display="flex" alignItems="center" gap={2} mb={1}>
          <Rating 
            value={categoryCodeToRating(hotel.categoryCode)} 
            precision={0.5} 
            readOnly 
            size="small"
          />
          <Typography variant="body2" color="text.secondary">
            {categoryCodeToRating(hotel.categoryCode)}
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={1}>
          <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
          <Typography variant="body2" color="text.secondary">
            {hotel.address.content}
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Main Image */}
        <Grid item xs={12} md={7}>
          <Card 
            sx={{ 
              borderRadius: 2, 
              boxShadow: 1,
              bgcolor: 'background.paper'
            }}
          >
            {hotel.images?.[0]?.path ? (
              <CardMedia
                component="img"
                height="400"
                image={`https://photos.hotelbeds.com/giata/bigger/${hotel.images[0].path}`}
                alt={hotel.name}
                sx={{ objectFit: 'cover' }}
              />
            ) : (
              <Box 
                height={400} 
                display="flex" 
                alignItems="center" 
                justifyContent="center"
                bgcolor="grey.100"
              >
                <Typography color="text.secondary">No image available</Typography>
              </Box>
            )}
          </Card>

          {/* Image Gallery Thumbnails */}
          <Box display="flex" gap={1} mt={1} overflow="auto">
            {hotel.images?.slice(1, 5).map((img, index) => (
              <Card 
                key={index} 
                sx={{ 
                  minWidth: 80, 
                  height: 80,
                  flexShrink: 0,
                  borderRadius: 1
                }}
              >
                <CardMedia
                  component="img"
                  height="100%"
                  image={`https://photos.hotelbeds.com/giata/bigger/${img.path}`}
                  alt={`${hotel.name} ${index + 2}`}
                  sx={{ objectFit: 'cover' }}
                />
              </Card>
            ))}
          </Box>
        </Grid>

        {/* Booking Panel */}
        <Grid item xs={12} md={5}>
          <Card 
            sx={{ 
              p: 3, 
              borderRadius: 2, 
              boxShadow: 2,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              position: 'sticky',
              top: 20
            }}
          >
            <Box mb={2}>
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                {selectedRate 
                  ? formatCurrency(parseFloat(selectedRate.net), hotel.currency) 
                  : 'Select room'}
                <Typography 
                  component="span" 
                  variant="body2" 
                  color="text.secondary"
                  ml={1}
                >
                  {selectedRate ? 'per night' : ''}
                </Typography>
              </Typography>
              
              {/* {selectedRate && (
                <Chip 
                  label={`${selectedRate.boardName} • ${selectedRate. === 'PAYMENT' ? 'Prepaid' : 'At Hotel'}`}
                  size="small" 
                  variant="outlined"
                  sx={{ 
                    borderColor: 'primary.main', 
                    color: 'primary.main',
                    fontWeight: 'medium',
                    mb: 1
                  }}
                />
              )} */}
            </Box>

            <Divider sx={{ my: 2 }} />
            
            <Box mb={3}>
              <Typography variant="subtitle2" fontWeight="bold" mb={1}>
                Check-in/Check-out
              </Typography>
              <Box display="flex" justifyContent="space-between">
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Check-in
                  </Typography>
                  <Typography>{hotel.checkIn || '2:00 PM'}</Typography>
                </Box>
                <Box textAlign="right">
                  <Typography variant="body2" color="text.secondary">
                    Check-out
                  </Typography>
                  <Typography>{hotel.checkOut || '11:00 AM'}</Typography>
                </Box>
              </Box>
            </Box>

            <Button
              variant="contained"
              fullWidth
              size="large"
              onClick={handleBooking}
              disabled={!selectedRate}
              sx={{
                py: 1.5,
                fontWeight: 'bold',
                boxShadow: 2,
                '&:hover': {
                  boxShadow: 4
                },
                '&.Mui-disabled': {
                  bgcolor: 'grey.300'
                }
              }}
            >
              {selectedRate ? 'Book Selected Room' : 'Select a Room'}
            </Button>

            {/* {selectedRate && (
              <Typography 
                variant="caption" 
                display="block" 
                textAlign="center" 
                mt={1}
                color="text.secondary"
              >
                {selectedRate.cancellationPolicies}
              </Typography>
            )} */}
          </Card>
        </Grid>

        {/* Description */}
        <Grid item xs={12}>
          <Typography variant="h6" fontWeight="bold" mb={2}>
            About this hotel
          </Typography>
          <Typography 
            variant="body1" 
            color="text.secondary" 
            paragraph
            sx={{ lineHeight: 1.7 }}
          >
            {hotel.description.content || 'No description available for this hotel.'}
          </Typography>
        </Grid>

        {/* Room Selection */}
        <Grid item xs={12}>
          <Typography variant="h6" fontWeight="bold" mb={2}>
            Select Your Room
          </Typography>
          
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={0} aria-label="room tabs">
              <Tab label="Available Rooms" />
            </Tabs>
          </Box>
          
          <Box sx={{ mt: 2 }}>
            {hotel.rooms.map((room, idx) => (
              <Card 
                key={room.id + idx}
                sx={{ 
                  mb: 2, 
                  border: selectedRoom?.code === room.code ? '2px solid' : '1px solid',
                  borderColor: selectedRoom?.id === room.id 
                    ? 'primary.main' 
                    : 'divider',
                  bgcolor: 'background.paper'
                }}
              >
                <Box 
                  display="flex" 
                  p={2} 
                  sx={{ cursor: 'pointer' }}
                  onClick={() => handleRoomSelect(room)}
                >
                  <Box 
                    component="img" 
                    src={hotel.images[0]?.path} 
                    alt={room.name}
                    sx={{ 
                      width: isMobile ? 80 : 120, 
                      height: isMobile ? 60 : 90,
                      borderRadius: 1,
                      objectFit: 'cover',
                      mr: 2
                    }}
                  />
                  <Box flex={1}>
                    <Typography variant="h6" fontWeight="bold">
                      {room.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mb={1}>
                      room.description • Sleeps {room.paxes?.toString()}
                      {/* {room.size && ` • ${room.size} m²`} */}
                    </Typography>
                    <Box display="flex" flexWrap="wrap" gap={0.5}>
                      {/* {room.amenities.map((amenity, index) => (
                        <Chip
                          key={index}
                          icon={getAmenityIcon(amenity) as any}
                          label={amenity}
                          variant="outlined"
                          size="small"
                          sx={{
                            borderColor: 'divider',
                            color: 'text.secondary',
                            '& .MuiChip-icon': {
                              color: 'primary.main',
                              width: 16,
                              height: 16
                            }
                          }}
                        />
                      ))} */}
                    </Box>
                  </Box>
                  <IconButton onClick={(e) => {
                    e.stopPropagation();
                    handleExpandRoom(room.id);
                  }}>
                    {expandedRoom === room.id ? <ExpandLess /> : <ExpandMore />}
                  </IconButton>
                </Box>
                
                <Collapse in={expandedRoom === room.id} timeout="auto" unmountOnExit>
                  <Divider />
                  <Box p={2}>
                    <Typography variant="subtitle2" fontWeight="bold" mb={1}>
                      Rate Options
                    </Typography>
                    <List>
                      {room.rates.map((rate, idx) => (
                        <ListItem
                          key={rate.rateKey + idx}
                          button
                          selected={selectedRate?.rateKey === rate.rateKey}
                          onClick={() => handleRateSelect(rate)}
                          sx={{
                            border: selectedRate?.rateKey === rate.rateKey ? '2px solid' : '1px solid',
                            borderColor: selectedRate?.rateKey === rate.rateKey 
                              ? 'primary.main' 
                              : 'divider',
                            borderRadius: 1,
                            mb: 1
                          }}
                        >
                          <ListItemIcon>
                            <CheckCircle 
                              color={selectedRate?.rateKey === rate.rateKey ? 'primary' : 'inherit'} 
                            />
                          </ListItemIcon>
                          <ListItemText 
                            primary={rate.boardName}
                            secondary={rate.cancellationPolicies.toString()}
                          />
                          <Box textAlign="right">
                            {rate.discount && (
                              <Typography 
                                variant="body2" 
                                color="error.main" 
                                sx={{ textDecoration: 'line-through' }}
                              >
                                {formatCurrency(parseFloat(rate.net) * 1.15, hotel.currency)}
                              </Typography>
                            )}
                            <Typography variant="h6" fontWeight="bold">
                              {formatCurrency(parseFloat(rate.net), hotel.currency)}
                            </Typography>
                            <Typography variant="caption">
                              {/* {rate.paymentType === 'PAYMENT' ? 'Prepaid' : 'At Hotel'} */}
                            </Typography>
                          </Box>
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                </Collapse>
              </Card>
            ))}
          </Box>
        </Grid>

        {/* Amenities */}
        {/* {hotel.amenities?.length > 0 && (
          <Grid item xs={12}>
            <Typography variant="h6" fontWeight="bold" mb={2}>
              Hotel Amenities
            </Typography>
            <Box 
              sx={{ 
                display: 'flex', 
                flexWrap: 'wrap', 
                gap: 1.5 
              }}
            >
              {hotel.amenities.map((amenity, index) => (
                <Chip
                  key={index}
                  icon={getAmenityIcon(amenity) as any}
                  label={amenity}
                  variant="outlined"
                  size="small"
                  sx={{
                    borderColor: 'divider',
                    color: 'text.secondary',
                    '& .MuiChip-icon': {
                      color: 'primary.main'
                    }
                  }}
                />
              ))}
            </Box>
          </Grid>
        )} */}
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
      <Grid item xs={12} md={7}>
        <Skeleton variant="rectangular" height={400} />
        <Box display="flex" gap={1} mt={1}>
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} variant="rectangular" width={80} height={80} />
          ))}
        </Box>
      </Grid>
      <Grid item xs={12} md={5}>
        <Skeleton variant="rectangular" height={300} />
      </Grid>
      <Grid item xs={12}>
        <Skeleton variant="text" width="30%" height={30} />
        <Skeleton variant="text" height={100} />
      </Grid>
    </Grid>
  </Box>
);

export default HotelDetail;
