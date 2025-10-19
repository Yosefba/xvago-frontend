import React from 'react';
import {
  Box,
  Chip,
  Grid,
  Paper,
  Stack,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Star, Wifi } from 'lucide-react';
import { LocalParking, Pool, Restaurant, FitnessCenter, AcUnit, LocalCafe, RoomService } from '@mui/icons-material';

const amenityIcons: Record<string, React.ReactNode> = {
  wifi: <Wifi />,
  parking: <LocalParking />,
  pool: <Pool />,
  restaurant: <Restaurant />,
  fitness: <FitnessCenter />,
  ac: <AcUnit />,
  breakfast: <LocalCafe />,
  roomService: <RoomService />,
};

const excludedFacilityGroups = ['Methods of payment', 'Hotel type'];
// ---------------------------------------------------------------------------
// Helper – you already have this, just keep the signature the same
// ---------------------------------------------------------------------------
const getAmenityIcon = (amenityName: string): React.ReactNode => {
    const key = Object.keys(amenityIcons).find((key) =>
      amenityName.toLowerCase().includes(key)
    );
    return key ? amenityIcons[key] : <Star />;
  };

// ---------------------------------------------------------------------------
// Main component (or the part of your component that renders the facilities)
// ---------------------------------------------------------------------------
export default function HotelFacilities({
  facilitiesInfo,
}: {
  facilitiesInfo: Map<string, FacilityInfo>;
}) {
  const theme = useTheme();

  console.log(facilitiesInfo)
  // Nothing to render?
  if (!facilitiesInfo?.size) return null;

  return (
    <Grid size={{xs: 12}}>
      {/* Section title */}
      <Typography variant="h6" fontWeight="bold" mb={2}>
        Hotel Facilities
      </Typography>

      {/* ------------------------------------------------------------------- */}
      {/* 1️⃣  Render every group in its own muted “paper” container          */}
      {/* ------------------------------------------------------------------- */}
      <Stack spacing={2}>
        {Array.from(facilitiesInfo.entries()).filter((e) => !excludedFacilityGroups.includes(e[0])).map(
          ([groupName, facilityInfo]) => (
            <Paper
              key={groupName}
              elevation={0}
              sx={{
                p: 1.5,
                border: `1px solid ${theme.palette.divider}`,
                bgcolor: theme.palette.background.default,
                borderRadius: 2,
              }}
            >
              {/* Group header */}
              <Box
                display="flex"
                alignItems="center"
                gap={1}
                mb={1}
                sx={{ color: 'text.secondary' }}
              >
                {getAmenityIcon(groupName)}
                <Typography
                  variant="subtitle2"
                  fontWeight={600}
                  sx={{ textTransform: 'capitalize' }}
                >
                  {groupName}
                </Typography>
              </Box>

              {/* 2️⃣  Facilities inside the group – displayed as tiny chips */}
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 1,
                }}
              >
                {facilityInfo.facilities.map((fac) => (

                    <Chip
                      label={fac.facilityName}
                      size="small"
                      variant="outlined"
                      sx={{
                        borderColor: 'divider',
                        color: 'text.secondary',
                        '& .MuiChip-icon': {
                          color: 'primary.main',
                        },
                      }}
                    />
                ))}
              </Box>
            </Paper>
          )
        )}
      </Stack>
    </Grid>
  );
}

/* ---------------------------------------------------------------------------
   Types (keep them where you define your data)
   --------------------------------------------------------------------------- */
interface FacilityInfo {
  facilities: Array<{
    facilityName: string;
    facilityCode: string;
    // facility: object;   // <- omitted for now, as requested
    // … any other fields you need
  }>;
}
