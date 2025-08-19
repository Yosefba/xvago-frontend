import React from "react";
import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  Rating,
  Box,
  Chip,
} from "@mui/material";
import { categoryCodeToRating } from "./utils";

interface HotelCardProps {
  name: string;
  image: string;
  categoryCode: string;
  minRate: string;
  amenities: string[];
  currency: string;
  onClick: () => void;
}

const HotelCard: React.FC<HotelCardProps> = ({
  name,
  image,
  categoryCode,
  minRate,
  amenities,
  currency,
  onClick,
}) => {
  const rating = categoryCodeToRating(categoryCode);

  return (
    <Card
      sx={{
        maxWidth: 345,
        borderRadius: 3,
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
        "&:hover": {
          transform: "translateY(-5px)",
          boxShadow: "0 12px 28px rgba(0,0,0,0.15)",
          cursor: "pointer"
        },
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
      }}
      onClick={onClick}
    >
      <Box sx={{ position: "relative" }}>
        <CardMedia
          component="img"
          image={
            `https://photos.hotelbeds.com/giata/${image}`
          }
          alt={name}
          sx={{
            height: 200,
            width: "100%",
            objectFit: "cover",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: "40%",
            background:
              "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)",
            display: "flex",
            alignItems: "flex-end",
            p: 2,
          }}
        >
          <Typography
            variant="h6"
            component="h2"
            sx={{
              fontWeight: 700,
              color: "common.white",
              lineHeight: 1.2,
              maxWidth: "100%",
              display: "-webkit-box",
              WebkitLineClamp: 2, // Limits to 2 lines max
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {name}
          </Typography>
        </Box>
      </Box>

      <CardContent sx={{ flexGrow: 1, p: 2.5, pt: 2 }}>
        {/* Rating & price row */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Rating
              value={rating}
              precision={0.5}
              readOnly
              size="medium"
              sx={{ color: "#ffb400" }}
            />
            <Typography
              variant="body2"
              sx={{ fontWeight: 500, color: "text.secondary" }}
            >
              {rating}
            </Typography>
          </Box>

          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              color: "primary.main",
            }}
          >
            {minRate} {currency}
            <Typography
              component="span"
              sx={{ fontSize: "0.875rem", fontWeight: 400 }}
            >
              /night
            </Typography>
          </Typography>
        </Box>

        {/* Amenities */}
        <Box
          sx={{
            pt: 2,
            mt: 2,
            borderTop: "1px solid",
            borderColor: "divider",
            display: "flex",
            gap: 1,
            flexWrap: "wrap",
          }}
        >
          {amenities.slice(0, 4).map(
            (
              amenity,
              index // Limit to 4 amenities + indicator
            ) => (
              <Chip
                key={index}
                label={amenity}
                size="small"
                variant="outlined"
                sx={{
                  fontWeight: 500,
                  fontSize: "0.75rem",
                  color: "text.secondary",
                  borderColor: "divider",
                  borderRadius: 1.5,
                  padding: "0 4px",
                }}
              />
            )
          )}
          {amenities.length > 4 && (
            <Chip
              size="small"
              label={`+${amenities.length - 4}`}
              sx={{
                backgroundColor: "action.hover",
                fontWeight: 500,
                fontSize: "0.75rem",
              }}
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default HotelCard;
