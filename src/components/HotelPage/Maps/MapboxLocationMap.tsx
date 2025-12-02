import React, { useState } from 'react';
import { Card, CardContent, Typography, Dialog, DialogContent, Box, Button, useTheme, useMediaQuery, IconButton } from '@mui/material';
import Map, { Marker } from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CloseIcon from '@mui/icons-material/Close';
import { Drawer } from 'vaul';

// Replace with your Mapbox API key
const MAPBOX_API_KEY = 'pk.eyJ1IjoicGFpbWVpOTgiLCJhIjoiY21mYmllZWlwMG1nbDJrczQ2cGZqN3hpdyJ9.yczj70NpfW0iicOzz8t-SA';

interface PoiItem {
  name: string;
  distance: number;
}

interface HotelMapPreviewProps {
  coordinates: [number, number]; // [lng, lat]
  hotelName: string;
  pointsOfInterest?: Record<string, PoiItem[]>;
}

const MAX_VISIBLE_POIS = 5;

const HotelMapPreview: React.FC<HotelMapPreviewProps> = ({ coordinates, pointsOfInterest }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mapDialogOpen, setMapDialogOpen] = useState(false);
  const [lng, lat] = coordinates;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const hasPointsOfInterest = pointsOfInterest && Object.keys(pointsOfInterest).length > 0;

  // Calculate total POIs and whether we need "See all" button
  const totalPois = hasPointsOfInterest ? Object.values(pointsOfInterest).reduce((acc, pois) => acc + pois.length, 0) : 0;
  const needsSeeAll = totalPois > MAX_VISIBLE_POIS;

  // Get limited POIs for preview
  const getLimitedPois = () => {
    if (!pointsOfInterest) return {};
    const limited: Record<string, PoiItem[]> = {};
    let count = 0;

    for (const [category, pois] of Object.entries(pointsOfInterest)) {
      if (count >= MAX_VISIBLE_POIS) break;
      const remaining = MAX_VISIBLE_POIS - count;
      limited[category] = pois.slice(0, remaining);
      count += limited[category].length;
    }

    return limited;
  };

  const handleSeeAllClick = () => {
    if (isMobile) {
      setDrawerOpen(true);
    } else {
      setDialogOpen(true);
    }
  };

  const handleClose = () => {
    setDialogOpen(false);
    setDrawerOpen(false);
  };

  // POI List Component (reusable)
  const PoiList: React.FC<{ pois: Record<string, PoiItem[]> }> = ({ pois }) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {Object.entries(pois).map(([category, items]) => (
        <Box key={category}>
          <Typography
            variant="overline"
            sx={{
              mb: 0.75,
              display: 'block',
              color: theme.palette.text.secondary,
            }}
          >
            {category}
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
            {items.map((poi, index) => (
              <Box
                key={index}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flex: 1, minWidth: 0 }}>
                  <LocationOnIcon
                    sx={{
                      fontSize: '1rem',
                      color: theme.palette.text.disabled,
                      flexShrink: 0,
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{
                      color: theme.palette.text.primary,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {poi.name}
                  </Typography>
                </Box>
                <Typography
                  variant="caption"
                  sx={{
                    color: theme.palette.text.secondary,
                    fontWeight: 500,
                    flexShrink: 0,
                  }}
                >
                  {poi.distance >= 1000 ? `${(poi.distance / 1000).toFixed(1)} km` : `${poi.distance} m`}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      ))}
    </Box>
  );

  return (
    <>
      {/* Main Card with Desktop/Mobile Layout */}
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: { xs: 0, md: 3 }, borderColor: 'divider' }}>
        <CardContent sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              gap: 3,
              flex: 1,
            }}
          >
            {/* POIs Section - Desktop: left, Mobile: top */}
            {hasPointsOfInterest && (
              <Box
                sx={{
                  flex: { xs: '1 1 auto', md: '2 1 0' },
                  order: { xs: 2, md: 1 },
                  minWidth: 0,
                  maxWidth: { xs: '100%', md: '300px' },
                  maxHeight: { xs: 'none', md: 300 },
                }}
              >
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 600,
                    mb: 1.5,
                    color: theme.palette.text.primary,
                  }}
                >
                  Nearby Places
                </Typography>

                <Box
                  sx={{
                    maxHeight: { xs: 'none', md: 300 },
                    overflow: 'hidden',
                    my: 2,
                  }}
                >
                  <PoiList pois={getLimitedPois()} />
                </Box>

                {needsSeeAll && (
                  <Button onClick={handleSeeAllClick} variant="text" color="primary" sx={{ mt: 2 }}>
                    See all ({totalPois})
                  </Button>
                )}
              </Box>
            )}

            {/* Map Section - Desktop: right, Mobile: bottom */}
            <Box
              sx={{
                flex: { xs: '1 1 auto', md: '1 1 0' },
                order: { xs: 1, md: 2 },
                display: 'flex',
                flexDirection: 'column',
                minWidth: { xs: 0, md: hasPointsOfInterest ? '125px' : 0 },
                minHeight: { xs: '200px', md: 0 },
              }}
            >
              <Box
                onClick={() => setMapDialogOpen(true)}
                sx={{
                  height: { xs: '200px', md: '100%' },
                  flex: 1,
                  borderRadius: 4,
                  overflow: 'hidden',
                  border: `1px solid ${theme.palette.divider}`,
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    boxShadow: theme.shadows[3],
                  },
                }}
              >
                <Map
                  initialViewState={{
                    longitude: lng,
                    latitude: lat,
                    zoom: 15,
                  }}
                  style={{ height: '100%', width: '100%' }}
                  mapStyle="mapbox://styles/paimei98/cmfbh5ii4005k01qwbyl84ten"
                  mapboxAccessToken={MAPBOX_API_KEY}
                  interactive={false}
                >
                  <Marker longitude={lng} latitude={lat} anchor="bottom">
                    <LocationOnIcon sx={{ color: theme.palette.error.main, fontSize: '3rem' }} />
                  </Marker>
                </Map>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Desktop Dialog - All POIs */}
      <Dialog
        open={dialogOpen}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              maxHeight: '80vh',
            },
          },
        }}
      >
        <DialogContent>
          <Typography
            variant="h6"
            sx={{
              mb: 2,
              color: theme.palette.text.primary,
            }}
          >
            All Points of Interest
          </Typography>
          {pointsOfInterest && <PoiList pois={pointsOfInterest} />}
        </DialogContent>
      </Dialog>

      {/* Mobile Drawer - All POIs */}
      <Drawer.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
        <Drawer.Portal>
          <Drawer.Overlay
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
            }}
          />
          <Drawer.Content
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              maxHeight: '85vh',
              backgroundColor: theme.palette.background.paper,
              borderTopLeftRadius: 12,
              borderTopRightRadius: 12,
              display: 'flex',
              flexDirection: 'column',
              zIndex: 1000,
            }}
          >
            <Box
              sx={{
                width: 32,
                height: 4,
                borderRadius: 2,
                backgroundColor: theme.palette.grey[300],
                margin: '12px auto',
                flexShrink: 0,
              }}
            />
            <Box sx={{ p: 3, overflow: 'auto', flexGrow: 1 }}>
              <Typography
                variant="h6"
                sx={{
                  mb: 2,
                  color: theme.palette.text.primary,
                }}
              >
                All Points of Interest
              </Typography>
              {pointsOfInterest && <PoiList pois={pointsOfInterest} />}
            </Box>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

      {/* Interactive Map Dialog */}
      <Dialog
        open={mapDialogOpen}
        onClose={() => setMapDialogOpen(false)}
        maxWidth="lg"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              height: '80vh',
            },
          },
        }}
      >
        <DialogContent sx={{ padding: 0, height: '100%' }}>
          <Box sx={{ height: '100%', position: 'relative' }}>
            <IconButton
              onClick={() => setMapDialogOpen(false)}
              sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                zIndex: 1,
                backgroundColor: theme.palette.background.paper,
                boxShadow: theme.shadows[2],
                '&:hover': {
                  backgroundColor: theme.palette.background.paper,
                  boxShadow: theme.shadows[4],
                },
              }}
            >
              <CloseIcon />
            </IconButton>
            <Map
              initialViewState={{
                longitude: lng,
                latitude: lat,
                zoom: 15,
              }}
              style={{ height: '100%', width: '100%' }}
              mapStyle="mapbox://styles/paimei98/cmfbh5ii4005k01qwbyl84ten"
              mapboxAccessToken={MAPBOX_API_KEY}
            >
              <Marker longitude={lng} latitude={lat} anchor="bottom">
                <LocationOnIcon sx={{ color: theme.palette.error.main, fontSize: '2rem' }} />
              </Marker>
            </Map>
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default HotelMapPreview;
