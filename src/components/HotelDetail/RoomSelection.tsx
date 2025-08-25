import React from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Divider,
  IconButton,
  Collapse,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Grid,
  Chip,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import {
  ExpandMore,
  ExpandLess,
  CheckCircle,
  KingBed,
  People,
  LocalOffer,
} from "@mui/icons-material";
import { Room, ApiRate, EnrichedApiHotel } from "../../types/booking-api";

interface RoomSelectionProps {
  hotel: EnrichedApiHotel;
  selectedRoom: Room | undefined;
  selectedRate: ApiRate | undefined;
  expandedRoom: number | null;
  roomsInfo: Map<string, { description: string }> | undefined;
  onRoomSelect: (room: Room) => void;
  onRateSelect: (rate: ApiRate) => void;
  onExpandRoom: (roomId: number) => void;
  formatCurrency: (amount: number, currency: string) => string;
}

const RoomSelection: React.FC<RoomSelectionProps> = ({
  hotel,
  selectedRoom,
  selectedRate,
  expandedRoom,
  roomsInfo,
  onRoomSelect,
  onRateSelect,
  onExpandRoom,
  formatCurrency,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Available Rooms
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Select your preferred room and rate from the options below.
        </Typography>
      </Grid>

      {hotel.rooms.map((room) => (
        <Grid item xs={12} key={room.id}>
          <Card
            sx={{
              border: selectedRoom?.id === room.id ? "2px solid" : "1px solid",
              borderColor:
                selectedRoom?.id === room.id ? "primary.main" : "divider",
              borderRadius: 2,
              boxShadow: selectedRoom?.id === room.id ? 3 : 1,
              transition: "all 0.3s ease",
              "&:hover": {
                boxShadow: 6,
              },
            }}
          >
            <CardContent>
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                sx={{ cursor: "pointer" }}
                onClick={() => onRoomSelect(room)}
              >
                <Box display="flex" alignItems="center">
                  <CardMedia
                    component="img"
                    image={
                      hotel.images?.find(
                        (img: any) => img.roomCode === room.code
                      )?.path
                        ? `https://photos.hotelbeds.com/giata/bigger/${
                            hotel.images?.find(
                              (img: any) => img.roomCode === room.code
                            )?.path
                          }`
                        : ""
                    }
                    alt={room.name}
                    sx={{
                      width: isMobile ? 100 : 150,
                      height: isMobile ? 80 : 120,
                      borderRadius: 1,
                      objectFit: "cover",
                      mr: 2,
                    }}
                  />
                  <Box>
                    <Typography
                      variant="h6"
                      fontWeight="bold"
                      sx={{ textTransform: "capitalize" }}
                    >
                      {room.name}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ textTransform: "capitalize" }}
                    >
                      {roomsInfo &&
                        roomsInfo.get(room.code)?.description?.toLowerCase()}
                    </Typography>
                    <Box display="flex" alignItems="center" mt={1}>
                      <KingBed
                        fontSize="small"
                        color="action"
                        sx={{ mr: 0.5 }}
                      />
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mr: 2 }}
                      >
                        {/* {room.type} */}
                      </Typography>
                      <People
                        fontSize="small"
                        color="action"
                        sx={{ mr: 0.5 }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        Sleeps
                        {/* {room.paxes} */}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
                <IconButton
                  onClick={(e) => {
                    e.stopPropagation();
                    onExpandRoom(room.id);
                  }}
                >
                  {expandedRoom === room.id ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              </Box>

              <Collapse
                in={expandedRoom === room.id}
                timeout="auto"
                unmountOnExit
              >
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                  Rate Options
                </Typography>
                <List>
                  {room.rates.map((rate) => (
                    <ListItem
                      key={rate.rateKey}
                      button
                      selected={selectedRate?.rateKey === rate.rateKey}
                      onClick={() => onRateSelect(rate)}
                      sx={{
                        border:
                          selectedRate?.rateKey === rate.rateKey
                            ? "2px solid"
                            : "1px solid",
                        borderColor:
                          selectedRate?.rateKey === rate.rateKey
                            ? "primary.main"
                            : "divider",
                        borderRadius: 1,
                        mb: 1,
                        p: 2,
                        transition: "all 0.3s ease",
                        "&:hover": {
                          backgroundColor: "action.hover",
                        },
                      }}
                    >
                      <ListItemIcon>
                        <CheckCircle
                          color={
                            selectedRate?.rateKey === rate.rateKey
                              ? "primary"
                              : "inherit"
                          }
                        />
                      </ListItemIcon>
                      <ListItemText
                        primary={rate.boardName}
                        secondary={
                          <>
                            <Typography variant="body2" color="text.secondary">
                              {rate.cancellationPolicies.toString()}
                            </Typography>
                            {rate.discount && (
                              <Chip
                                icon={<LocalOffer />}
                                label={`Discount: ${rate.discount}%`}
                                color="success"
                                size="small"
                                sx={{ mt: 0.5 }}
                              />
                            )}
                          </>
                        }
                      />
                      <Box textAlign="right">
                        {rate.discount && (
                          <Typography
                            variant="body2"
                            color="error.main"
                            sx={{ textDecoration: "line-through" }}
                          >
                            {formatCurrency(
                              parseFloat(rate.net) * 1.15,
                              hotel.currency
                            )}
                          </Typography>
                        )}
                        <Typography variant="h6" fontWeight="bold">
                          {formatCurrency(parseFloat(rate.net), hotel.currency)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {/* {rate.paymentType === "PAYMENT" ? "Prepaid" : "At Hotel"} */}
                        </Typography>
                      </Box>
                    </ListItem>
                  ))}
                </List>
              </Collapse>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default RoomSelection;
