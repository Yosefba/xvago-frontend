import { Box, Button, CardMedia, Chip, Paper, Typography, useMediaQuery, useTheme } from "@mui/material";
import { EnrichedApiHotel, Room } from "../../types/booking-api";
import { memo } from "react";
import { getRoomImage } from "./RoomSelection";
import { KingBed, People, Wifi } from "@mui/icons-material";
import { formatCurrency } from "./HotelDetail";

type Props = {
  room: Room;
  isSelected: boolean;
  onSelect: (room: Room) => void;
  roomsInfo?: Map<string, any>;
  hotel: EnrichedApiHotel;
};

export const RoomListItem = memo(function RoomListItem({
  room,
  isSelected,
  onSelect,
  roomsInfo,
  hotel,
}: Props) {
  const theme = useTheme();
  const isSmDown = useMediaQuery(theme.breakpoints.down("sm"));

  // ---- Data -----------------------------------------------------------------
  const roomInfo = roomsInfo?.get(room.code);
  const description = roomInfo?.description?.toLowerCase?.() ?? "";

  const bestRate = room.rates?.reduce((a, b) => (Number(a.net) < Number(b.net) ? a : b));
  const bestPrice = bestRate ? Number(bestRate.net) : 0;

  const isAlmostSoldOut = !!room.rates?.[0]?.allotment && room.rates[0].allotment < 5;

  // ---- UI helpers -----------------------------------------------------------
  const imgSize = { xs: 56, sm: 72, md: 80 };
  const gapSize = { xs: 1, sm: 1.5 };
  const titleVariant = "subtitle2";
  const priceVariant = "h6";

  // ---- Event ----------------------------------------------------------------
  const handleSelect = () => onSelect(room);

  // ---- Render ---------------------------------------------------------------
  return (
    <Paper
      component="button"
      onClick={handleSelect}
      role="button"
      aria-selected={isSelected}
      aria-label={`Select ${room.name}`}
      tabIndex={0}
      elevation={0}
      variant="outlined"
      sx={{
        display: "flex",
        width: "100%",
        borderRadius: 1.5,
        mb: 1,
        p: 1,
        textAlign: "left",
        cursor: "pointer",
        borderWidth: 1,
        borderColor: isSelected ? "primary.main" : "divider",
        backgroundColor: isSelected ? "action.hover" : "background.paper",
        transition: "border-color 0.2s, background-color 0.2s",
        "&:hover, &:focus-visible": {
          borderColor: "primary.main",
          backgroundColor: "action.hover",
          outline: "none",
        },
        // Ensure a decent tap‑target
        minHeight: 96,
      }}
    >
      {/* ----------------------------------------------------- Image ------------------------------------------------------ */}
      <CardMedia
        component="img"
        src={getRoomImage(hotel, room)}
        alt={room.name}
        sx={{
          width: imgSize,
          height: 80,
          borderRadius: 1,
          flexShrink: 0,
          objectFit: "cover",
          // Skeleton fallback while image loads
          backgroundColor: "background.default",
        }}
      />

      {/* ----------------------------------------------------- Content ---------------------------------------------------- */}
      <Box
        flexGrow={1}
        sx={{
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          ml: 1.5,
          gap: 0.75,
          overflow: "hidden",
        }}
      >
        {/* ---- Title + sold‑out badge ---- */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Typography
            variant={titleVariant}
            fontWeight={600}
            sx={{ textTransform: "capitalize", flexGrow: 1 }}
          >
            {room.name}
          </Typography>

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
                ml: 0.5,
                // Pulse only when motion is allowed
                "@media (prefers-reduced-motion: no-preference)": {
                  animation: "pulse 1.6s infinite",
                },
                "@keyframes pulse": {
                  "0%": { transform: "scale(1)" },
                  "50%": { transform: "scale(1.07)" },
                  "100%": { transform: "scale(1)" },
                },
              }}
            />
          )}
        </Box>

        {/* ---- Description (single line) ---- */}
        {description && (
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{ textTransform: "capitalize" }}
          >
            {description}
          </Typography>
        )}

        {/* ---- Amenities (icons + text) ---- */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: gapSize,
            flexWrap: isSmDown ? "wrap" : "nowrap",
          }}
        >
          {/* Bed count */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <KingBed fontSize="small" />
            <Typography variant="caption" noWrap>
              {/* {room.beds ?? 1} bed{room.beds > 1 ? "s" : ""} */}
            </Typography>
          </Box>

          {/* Guest capacity */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <People fontSize="small" />
            <Typography variant="caption" noWrap>
              {/* {room.paxes ?? 2} guest{room.paxes > 1 ? "s" : ""} */}
            </Typography>
          </Box>
        </Box>

        {/* ---- Price + CTA ---- */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: "auto" }}>
          {/* Price */}
          <Typography variant={priceVariant} color="primary" sx={{ fontWeight: 600 }}>
            {formatCurrency(bestPrice, hotel.currency)}
          </Typography>

          {/* CTA */}
          <Button
            variant={isSelected ? "contained" : "outlined"}
            size="small"
            color="primary"
            sx={{
              minWidth: 80,
              height: 32,
              fontWeight: 600,
              fontSize: 12,
              px: 1.5,
              textTransform: "none",
              // Subtle elevation on hover for better affordance
              "&:hover": {
                boxShadow: 2,
              },
            }}
          >
            {isSelected ? "Selected" : "Select"}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
});