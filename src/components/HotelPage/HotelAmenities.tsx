import React from 'react';
import { Box, Typography, Grid, Paper, useTheme } from '@mui/material';
import { getAmenityIcon } from '../../utils/amenityIconMapping';

interface AmenityGroup {
  groupName: string;
  features: string[];
}

interface HotelAmenitiesProps {
  amenities: AmenityGroup[];
  amenitiesRef?: React.Ref<HTMLDivElement>;
}

const HotelAmenities: React.FC<HotelAmenitiesProps> = ({ amenities, amenitiesRef }) => {
  const theme = useTheme();

  if (!amenities || amenities.length === 0) {
    return null;
  }

  return (
    <Box ref={amenitiesRef}>
      <Paper
        elevation={0}
        sx={{
          mx: { xs: 0, md: 2 },
          p: { xs: 2, sm: 3 },
          borderRadius: { xs: 0, md: 3 },
          border: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.paper,
          transition: 'box-shadow 0.3s ease',
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            mb: 3,
            color: theme.palette.text.primary,
            letterSpacing: '-0.01em',
          }}
        >
          All Amenities
        </Typography>
        <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
          {amenities.map((group, groupIndex) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={groupIndex}>
              <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <Typography
                  component="h6"
                  sx={{
                    fontWeight: 700,
                    color: theme.palette.text.primary,
                    fontSize: '0.75rem',
                    mb: 2,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {group.groupName}
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {group.features.map((feature, featureIndex) => {
                    const Icon = getAmenityIcon(feature);
                    return (
                      <Box
                        key={featureIndex}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          color: theme.palette.text.secondary,
                          fontSize: '0.9rem',
                          fontWeight: 500,
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          cursor: 'default',
                          '&:hover': {
                            color: theme.palette.primary.main,
                          },
                        }}
                      >
                        <Box
                          sx={{
                            width: 24, // fixed width to align with other icons
                            height: 24, // match your icon size
                            color: theme.palette.primary.main,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            '&:hover': {
                              transform: 'scale(1.1)',
                            },
                          }}
                        >
                          <Icon />
                        </Box>
                        <Typography
                          component="span"
                          sx={{
                            fontSize: '0.9rem',
                            fontWeight: 500,
                            color: 'inherit',
                          }}
                        >
                          {feature}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Paper>
    </Box>
  );
};

export default HotelAmenities;
