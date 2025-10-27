import React, { useState, useCallback } from 'react';
import { Card, CardMedia, CardContent, Typography, Dialog, DialogContent, DialogTitle, Box, IconButton, Alert } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for Leaflet marker icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Move API key to environment variable (still not ideal for production)
const STADIA_API_KEY = import.meta.env.VITE_STADIA_API_KEY;

interface HotelMapPreviewProps {
  coordinates: [number, number]; // [lng, lat]
  hotelName: string;
  previewImage?: string; // Optional custom preview image
  address?: string; // Optional address to display
}

const HotelMapPreview: React.FC<HotelMapPreviewProps> = ({ coordinates, hotelName, previewImage, address }) => {
  const [open, setOpen] = useState(false);
  const [mapError, setMapError] = useState(false);

  const handleClickOpen = useCallback(() => {
    setOpen(true);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  // Validate coordinates
  const [lng, lat] = coordinates;
  const isValidCoordinates = typeof lat === 'number' && typeof lng === 'number' && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;

  if (!isValidCoordinates) {
    console.error('Invalid coordinates:', coordinates);
    return null;
  }

  // Generate static map URL
  const staticMapUrl =
    previewImage ||
    `https://tiles.stadiamaps.com/static/${lng},${lat},15,0,0/400x300.png${STADIA_API_KEY ? `?api_key=${STADIA_API_KEY}` : ''}`;

  return (
    <>
      {/* Preview Card */}
      <Card
        onClick={handleClickOpen}
        role="button"
        tabIndex={0}
        onKeyPress={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            handleClickOpen();
          }
        }}
        aria-label={`View ${hotelName} on map`}
        sx={{
          cursor: 'pointer',
          transition: 'transform 0.2s, box-shadow 0.2s',
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: 6,
          },
          '&:focus': {
            outline: '2px solid #1976d2',
            outlineOffset: '2px',
          },
        }}
      >
        <CardMedia
          component="img"
          height="300"
          image={staticMapUrl}
          alt={`Map preview of ${hotelName}`}
          loading="lazy"
          onError={() => setMapError(true)}
          sx={{
            objectFit: 'cover',
            borderBottom: '1px solid #eee',
          }}
        />
        <CardContent>
          <Typography variant="h6" component="div" gutterBottom>
            {hotelName}
          </Typography>
          {address && (
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {address}
            </Typography>
          )}
          <Typography variant="body2" color="primary">
            Click to view interactive map
          </Typography>
        </CardContent>
      </Card>

      {/* Interactive Map Dialog */}
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        aria-labelledby="map-dialog-title"
        sx={{
          '& .MuiDialog-paper': {
            height: '80vh',
            maxHeight: '800px',
          },
        }}
      >
        <DialogTitle id="map-dialog-title" sx={{ pr: 6 }}>
          {hotelName}
          <IconButton
            aria-label="close"
            onClick={handleClose}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: theme => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ padding: 0, height: '100%' }}>
          <Box sx={{ height: '100%', position: 'relative' }}>
            {!STADIA_API_KEY && (
              <Alert severity="warning" sx={{ m: 2 }}>
                Map API key is missing. Please configure VITE_STADIA_API_KEY.
              </Alert>
            )}
            {open && STADIA_API_KEY && (
              <MapContainer
                center={[lat, lng]}
                zoom={15}
                minZoom={12}
                maxZoom={18}
                maxBounds={[
                  [lat - 0.1, lng - 0.1],
                  [lat + 0.1, lng + 0.1],
                ]}
                maxBoundsViscosity={1.0}
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={true}
              >
                <TileLayer
                  url={`https://tiles.stadiamaps.com/tiles/outdoors/{z}/{x}/{y}{r}.png?api_key=${STADIA_API_KEY}`}
                  attribution='&copy; <a href="https://www.stadiamaps.com/" target="_blank" rel="noopener noreferrer">Stadia Maps</a>'
                  maxZoom={18}
                />
                <Marker position={[lat, lng]}>
                  <Popup>
                    <strong>{hotelName}</strong>
                    {address && (
                      <>
                        <br />
                        {address}
                      </>
                    )}
                  </Popup>
                </Marker>
              </MapContainer>
            )}
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
};

// Proper memo comparison
export default React.memo(HotelMapPreview, (prev, next) => {
  return (
    prev.hotelName === next.hotelName &&
    prev.coordinates[0] === next.coordinates[0] &&
    prev.coordinates[1] === next.coordinates[1] &&
    prev.previewImage === next.previewImage &&
    prev.address === next.address
  );
});
