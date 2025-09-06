import React, { memo, useCallback } from "react";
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
  ListItemButton,
  Stack,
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
  expandedRoom: number | null; // no longer used – kept for backward‑compatibility
  roomsInfo: Map<string, { description: string }> | undefined;
  onRoomSelect: (room: Room) => void;
  onRateSelect: (rate: ApiRate) => void;
  onExpandRoom: (roomId: number) => void; // kept but not used in the new UI
  formatCurrency: (amount: number, currency: string) => string;
}

/* ------------------------------------------------------------------ */
/* Helper – builds the full image URL (with fallback). */
const getRoomImage = (hotel: EnrichedApiHotel, room: Room) => {
  const img = hotel.images?.find((i: any) => i.roomCode === room.code);
  if (!img?.path) return ""; // you could point to a placeholder asset here
  return `https://photos.hotelbeds.com/giata/bigger/${img.path}`;
};

/* ------------------------------------------------------------------ */
/* Main component – memoised to avoid needless re‑renders. */
const RoomSelection: React.FC<RoomSelectionProps> = memo(
  ({
    hotel,
    selectedRoom,
    selectedRate,
    roomsInfo,
    onRoomSelect,
    onRateSelect,
    formatCurrency,
  }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    /* -------------------------------------------------------------- */
    /* Click‑handlers – wrapped in useCallback for stable refs.       */
    const handleRoomClick = useCallback(
      (room: Room) => () => onRoomSelect(room),
      [onRoomSelect]
    );

    const handleRateClick = useCallback(
      (rate: ApiRate) => () => onRateSelect(rate),
      [onRateSelect]
    );

    /* -------------------------------------------------------------- */
    /* ---------- LEFT: LIST OF ROOMS -------------------------------- */
    const RoomList = (
      <Box
        sx={{
          maxHeight: isMobile ? "auto" : "80vh",
          overflowY: "auto",
          pr: isMobile ? 0 : 1,
        }}
      >
        <List dense>
          {hotel.rooms.map((room) => {
            const isSelected = selectedRoom?.id === room.id;
            const description =
              roomsInfo?.get(room.code)?.description?.toLowerCase() ?? "";
            return (
              <ListItemButton
                key={room.id}
                selected={isSelected}
                onClick={handleRoomClick(room)}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  alignItems: "flex-start",
                }}
              >
                <CardMedia
                  component="img"
                  src={getRoomImage(hotel, room)}
                  alt={room.name}
                  sx={{
                    width: isMobile ? 80 : 120,
                    height: isMobile ? 60 : 80,
                    borderRadius: 1,
                    mr: 2,
                    objectFit: "cover",
                    flexShrink: 0,
                  }}
                />
                <Box flexGrow={1}>
                  <Typography
                    variant="subtitle1"
                    fontWeight="medium"
                    sx={{ textTransform: "capitalize" }}
                  >
                    {room.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      textTransform: "capitalize",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {description}
                  </Typography>
                  <Box display="flex" alignItems="center" mt={0.5}>
                    <KingBed fontSize="small" color="action" sx={{ mr: 0.5 }} />
                    <Typography variant="caption" color="text.secondary">
                      {/* {room.type} */}
                    </Typography>
                    <People fontSize="small" color="action" sx={{ mx: 0.5 }} />
                    <Typography variant="caption" color="text.secondary">
                      Sleeps {/* {room.paxes} */}
                    </Typography>
                  </Box>
                </Box>
              </ListItemButton>
            );
          })}
        </List>
      </Box>
    );

    /* -------------------------------------------------------------- */
    /* ------- RIGHT: DETAILS + RATES OF THE SELECTED ROOM ---------- */
    const RoomDetails = selectedRoom ? (
      <Card
        sx={{
          height: isMobile ? "auto" : "80vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <CardContent
          sx={{
            flexGrow: 1,
            overflowY: "auto",
            p: 2,
            "&::-webkit-scrollbar": { width: "0.4rem" },
          }}
        >
          {/* ---------- Header: Image + Basic Info ---------- */}
          <Box display="flex" flexDirection={isMobile ? "column" : "row"} mb={2}>
            <CardMedia
              component="img"
              src={getRoomImage(hotel, selectedRoom)}
              alt={selectedRoom.name}
              sx={{
                width: isMobile ? "100%" : 200,
                height: isMobile ? 150 : "auto",
                borderRadius: 1,
                objectFit: "cover",
                mr: isMobile ? 0 : 2,
                mb: isMobile ? 1 : 0,
              }}
            />
            <Box flexGrow={1}>
              <Typography
                variant="h5"
                fontWeight="bold"
                sx={{ textTransform: "capitalize" }}
              >
                {selectedRoom.name}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  textTransform: "capitalize",
                  mt: 0.5,
                }}
              >
                {roomsInfo?.get(selectedRoom.code)?.description}
              </Typography>
            </Box>
          </Box>

          {/* ---------- Rate list ---------- */}
          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle1" fontWeight="medium" gutterBottom>
            Rate Options
          </Typography>

          <List disablePadding>
            {selectedRoom.rates.map((rate) => {
              const isRateSelected = selectedRate?.rateKey === rate.rateKey;
              return (
                <ListItemButton
                  key={rate.rateKey}
                  selected={isRateSelected}
                  onClick={handleRateClick(rate)}
                  sx={{
                    borderRadius: 1,
                    mb: 1,
                    border: isRateSelected ? "2px solid" : "1px solid",
                    borderColor: isRateSelected
                      ? "primary.main"
                      : "divider",
                    p: 2,
                    alignItems: "flex-start",
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <CheckCircle
                      color={isRateSelected ? "primary" : "inherit"}
                    />
                  </ListItemIcon>

                  <Box flexGrow={1}>
                    <Typography variant="subtitle2" fontWeight="medium">
                      {rate.boardName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {rate.cancellationPolicies?.join(", ")}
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
                  </Box>

                  <Box textAlign="right" minWidth={80}>
                    {/* Strikethrough old price, if there’s a discount */}
                    {rate.discount && (
                      <Typography
                        variant="caption"
                        color="error.main"
                        sx={{ textDecoration: "line-through", display: "block" }}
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
                  </Box>
                </ListItemButton>
              );
            })}
          </List>
        </CardContent>
      </Card>
    ) : (
      // Empty state – show a nice placeholder when no room is selected yet.
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        height={isMobile ? "auto" : "80vh"}
        p={4}
        color="text.secondary"
      >
        <Typography variant="h6" textAlign="center">
          Select a room on the left to see its rates.
        </Typography>
      </Box>
    );

    /* -------------------------------------------------------------- */
    /* ----------------- MAIN LAYOUT -------------------------------- */
    return (
      <Box p={isMobile ? 2 : 3}>
        {/* Header – stays the same for both breakpoints */}
        <Box mb={3}>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Available Rooms
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Choose a room and a rate that best fits your stay.
          </Typography>
        </Box>

        {/* Desktop (md+) – two columns; Mobile – stacked */}
        <Stack
          direction={isMobile ? "column" : "row"}
          spacing={isMobile ? 2 : 3}
          alignItems="stretch"
        >
          {/* Left column (room list) */}
          <Box
            flex={isMobile ? "none" : "0 0 30%"}
            minWidth={isMobile ? "100%" : 250}
          >
            {RoomList}
          </Box>

          {/* Right column (room details & rates) */}
          <Box flex={1}>{RoomDetails}</Box>
        </Stack>
      </Box>
    );
  }
);

export default RoomSelection;