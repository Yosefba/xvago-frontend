import React, { useState } from 'react';
import { Card, CardMedia, CardContent, Typography, Dialog, DialogContent, Box, IconButton } from '@mui/material';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for Leaflet marker icon issue in Webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Replace with your Stadia Maps API key
const STADIA_API_KEY = '52655b1d-102f-4147-9003-352c439c33c2';

interface HotelMapPreviewProps {
    coordinates: [number, number]; // [lng, lat]
    hotelName: string;
}

const HotelMapPreview: React.FC<HotelMapPreviewProps> = ({ coordinates, hotelName }) => {
    const [open, setOpen] = useState(false);

    const handleClickOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const [lng, lat] = coordinates;

    // Generate static map URL (Stadia Maps Static API)
    const staticMapUrl = `https://tiles.stadiamaps.com/static/${lng},${lat},15,0,0/400x300.png?api_key=${STADIA_API_KEY}`;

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
                    image={
                        'https://www.pcwelt.de/wp-content/uploads/2023/04/4176870_original-1.jpg?quality=50&strip=all'
                    }
                    alt={`Map preview of ${hotelName}`}
                    sx={{
                        objectFit: 'cover',
                        borderBottom: '1px solid #eee',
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
                        {open && (
                            <MapContainer
                                center={[lat, lng]}
                                zoom={15}
                                minZoom={14} // 👈 Prevent zooming out too far
                                maxBounds={[
                                    [lat - 0.05, lng - 0.05], // SW corner
                                    [lat + 0.05, lng + 0.05], // NE corner — adjust as needed
                                ]}
                                style={{ height: '100%', width: '100%', zIndex: 0 }}
                                scrollWheelZoom={true}
                            >
                                <TileLayer
                                    url={`https://tiles.stadiamaps.com/tiles/outdoors/{z}/{x}/{y}{r}.png?api_key=${STADIA_API_KEY}`}
                                    attribution='&copy; <a href="https://www.stadiamaps.com/"target="_blank">Stadia Maps</a>'
                                />
                                <Marker position={[lat, lng]}>
                                    <Popup>{hotelName}</Popup>
                                </Marker>
                            </MapContainer>
                        )}
                    </Box>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default React.memo(HotelMapPreview);
