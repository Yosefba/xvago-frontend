import React, { useEffect, useState } from "react";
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
  useMediaQuery,
} from "@mui/material";
import {
  ArrowBack,
  LocationOn,
  ExpandMore,
  ExpandLess,
  CheckCircle,
} from "@mui/icons-material";
import { categoryCodeToRating } from "../HotelCard/utils";
import { ApiRate, EnrichedApiHotel, Room } from "../../types/booking-api";
import axios from "axios";
import HotelFacilities from "./HotelFacilities";
import RoomSelection from "./RoomSelection";
import HotelMedia from "./HotelMedia";

interface FacilityInfo {
  facilities: Array<{
    facilityName: string;
    facilityCode: string;
    facility: object;
    // other relevant fields from elem
  }>;
}

interface HotelDetailProps {
  hotel: EnrichedApiHotel;
  onBack?: () => void;
  onBook?: (rate: ApiRate) => void;
  loading?: boolean;
  selectedRoom: Room | undefined;
  setSelectedRoom: (room: Room) => void;
  selectedRate: ApiRate | undefined;
  setSelectedRate: (rate: ApiRate) => void;
}

const HotelDetail: React.FC<HotelDetailProps> = ({
  hotel,
  onBack,
  onBook,
  loading = false,
  selectedRate,
  selectedRoom,
  setSelectedRate,
  setSelectedRoom
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [expandedRoom, setExpandedRoom] = useState<number | null>(null);
  const [roomsInfo, setRoomsInfo] =
    useState<Map<string, { description: string }>>();
  const [facilitiesInfo, setFacilitiesInfo] =
    useState<Map<string, FacilityInfo>>();

  if (loading) {
    return <HotelDetailSkeleton />;
  }

  useEffect(() => {
    console.log(hotel.code);
    axios
      .get(`http://localhost:3000/api/hotels/details`, {
        params: {
          code: hotel.code,
        },
      })
      .then((response) => {
        setRoomsInfo(new Map(Object.entries(response.data.roomsInfo)));
        setFacilitiesInfo(
          new Map(Object.entries(response.data.facilitiesInfo))
        );
      })
      .catch((error) => {
        console.error("Error fetching hotel details:", error);
      });
  }, []);

  const formatCurrency = (amount: number, currency: string): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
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
      window.history.pushState(null, "");
    }
  };

  return (
    <Box
      sx={{
        color: "text.primary",
        borderRadius: 1,
        p: isMobile ? 1 : 2,
      }}
    >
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
          <LocationOn sx={{ fontSize: 16, color: "text.secondary" }} />
          <Typography variant="body2" color="text.secondary">
            {hotel.address.content}
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Main Image */}
        <HotelMedia hotel={hotel} />
        {/* Booking Panel */}
        <Grid item xs={12} md={5}>
          <Card
            sx={{
              p: 3,
              borderRadius: 2,
              boxShadow: 2,
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: "divider",
              position: "sticky",
              top: 20,
            }}
          >
            <Box mb={2}>
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                {selectedRate
                  ? formatCurrency(parseFloat(selectedRate.net), hotel.currency)
                  : "Select room"}
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                  ml={1}
                >
                  {selectedRate ? "per night" : ""}
                </Typography>
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Button
              variant="contained"
              fullWidth
              size="large"
              onClick={handleBooking}
              disabled={!selectedRate}
              sx={{
                py: 1.5,
                fontWeight: "bold",
                boxShadow: 2,
                "&:hover": {
                  boxShadow: 4,
                },
                "&.Mui-disabled": {
                  bgcolor: "grey.300",
                },
              }}
            >
              {selectedRate ? "Book Selected Room" : "Select a Room"}
            </Button>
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
            {hotel.description.content ||
              "No description available for this hotel."}
          </Typography>
        </Grid>
        <Grid item xs={12}>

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

        {/* Facilities */}
        {facilitiesInfo && <HotelFacilities facilitiesInfo={facilitiesInfo} />}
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
          {[1, 2, 3, 4].map((i) => (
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
