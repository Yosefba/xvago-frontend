// AIzaSyBD-IfFOu-sFfuwW6Sb3yEppPmI2dmT64Y
import React, { useState } from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  Typography,
  Dialog,
  DialogContent,
  Box,
} from '@mui/material';
import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api';

// Replace with your Google Maps API key
const GOOGLE_MAPS_API_KEY = 'AIzaSyBD-IfFOu-sFfuwW6Sb3yEppPmI2dmT64Y';

interface HotelMapPreviewProps {
  coordinates: [number, number]; // [lng, lat]
  hotelName: string;
}

const mapContainerStyle = {
  width: '100%',
  height: '100%',
};

const options = {
  disableDefaultUI: false,
  zoomControl: true,
  scrollwheel: true,
};

const HotelMapPreview: React.FC<HotelMapPreviewProps> = ({ coordinates, hotelName }) => {
  const [open, setOpen] = useState(false);
  const [lng, lat] = coordinates;

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  // Generate Google Static Map URL
  const staticMapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=15&size=400x300&markers=color:red%7C${lat},${lng}&key=${GOOGLE_MAPS_API_KEY}`;

  // Load Google Maps script for interactive map
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
  });

  if (loadError) return <div>Error loading maps</div>;

  return (
    <>
      {/* Preview Card */}
      <Card
        onClick={handleClickOpen}
        sx={{
          cursor: 'pointer',
          transition: 'transform 0.2s',
          '&:hover': {
            transform: 'scale(1.02)',
            boxShadow: 6,
          },
        }}
      >
        <CardMedia
          component="img"
          height="300"
          image={staticMapUrl}
          alt={`Map preview of ${hotelName}`}
          sx={{
            objectFit: 'cover',
            borderBottom: '1px solid #eee',
          }}
          onError={(e) => {
            console.error('Failed to load static map. Check API key or URL.');
            (e.target as HTMLImageElement).src = '/path-to-fallback-image.jpg';
          }}
        />
        <CardContent>
          <Typography variant="h6" component="div" gutterBottom>
            {hotelName}
          </Typography>
          <Typography variant="body2" color="text.secondary">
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
        sx={{ '& .MuiDialog-paper': { height: '80vh' } }}
      >
        <DialogContent sx={{ padding: 0, height: '100%' }}>
          <Box sx={{ height: '100%', position: 'relative' }}>
            {isLoaded ? (
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={{ lat, lng }}
                zoom={15}
                options={options}
              >
                <Marker position={{ lat, lng }} />
              </GoogleMap>
            ) : (
              <div>Loading map...</div>
            )}
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default HotelMapPreview;