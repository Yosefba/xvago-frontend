import React, { useState } from 'react';
import { Card, CardMedia, CardContent, Typography, Dialog, DialogContent, Box, IconButton } from '@mui/material';
import Map, { Marker, Popup } from 'react-map-gl/mapbox';
import 'mapbox-gl/dist/mapbox-gl.css';

// Replace with your Mapbox API key
const MAPBOX_API_KEY = 'pk.eyJ1IjoicGFpbWVpOTgiLCJhIjoiY21mYmllZWlwMG1nbDJrczQ2cGZqN3hpdyJ9.yczj70NpfW0iicOzz8t-SA';

interface HotelMapPreviewProps {
  coordinates: [number, number]; // [lng, lat]
  hotelName: string;
}

const HotelMapPreview: React.FC<HotelMapPreviewProps> = ({ coordinates, hotelName }) => {
  const [open, setOpen] = useState(false);
  const [lng, lat] = coordinates;

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  // Generate static map URL (Mapbox Static API)
  const staticMapUrl = `https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/pin-s+ff0000(${lng},${lat})/${lng},${lat},15,0/360x200?access_token=${MAPBOX_API_KEY}`;

  return (
    <>
      {/* Preview Card */}
      <Card
        onClick={handleClickOpen}
        sx={{
          cursor: 'pointer',
          transition: 'transform 0.2s',
          '&:hover': {
            boxShadow: 1,
          },
        }}
      >
        <CardMedia
          component="img"
          image={staticMapUrl}
          alt={`Map preview of ${hotelName}`}
          sx={{
            objectFit: 'cover',
          }}
        />
        <CardContent>
          <Typography variant="h6" component="div" gutterBottom>
            {hotelName}
          </Typography>
        </CardContent>
      </Card>

      {/* Interactive Map Dialog */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth sx={{ '& .MuiDialog-paper': { height: '80vh' } }}>
        <DialogContent sx={{ padding: 0, height: '100%' }}>
          <Box sx={{ height: '100%', position: 'relative' }}>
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
                <Popup closeButton={false} closeOnClick={false} anchor="top" latitude={lat} longitude={lng}>
                  {hotelName}
                </Popup>
              </Marker>
            </Map>
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default HotelMapPreview;
