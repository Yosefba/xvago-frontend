import React, { useEffect, useState } from 'react';
import { Box, Typography, Skeleton, Card, CardContent, Divider } from '@mui/material';
import { getRoomAvailability } from '../../api/hotelApi';
import { RoomAvailabilityDto } from '../../types/RoomAvailabilityDto';
import { RoomOccupancyConfig } from '../../types/general';

interface RoomAvailabilityProps {
  hid: number;
  checkIn: string;
  checkOut: string;
  guests: RoomOccupancyConfig;
}

export const RoomAvailability: React.FC<RoomAvailabilityProps> = ({ hid, checkIn, checkOut, guests }) => {
  const [data, setData] = useState<RoomAvailabilityDto | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAvailability = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getRoomAvailability({
          hid,
          checkin: checkIn,
          checkout: checkOut,
          guests,
        });
        setData(result);
      } catch (err) {
        console.error('Failed to fetch room availability', err);
        setError('Unable to load room availability.');
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, [hid, checkIn, checkOut, guests]);

  if (loading) {
    return (
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Room Availability
        </Typography>
        {[1, 2, 3].map(i => (
          <Card key={i} sx={{ mb: 2 }}>
            <CardContent>
              <Skeleton variant="text" width="60%" height={30} />
              <Skeleton variant="text" width="40%" height={20} />
              <Skeleton variant="text" width="80%" height={20} />
              <Skeleton variant="text" width="70%" height={20} />
            </CardContent>
          </Card>
        ))}
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ mt: 4 }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  if (!data || data.roomsAvailable.length === 0) {
    return (
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6">No rooms available for the selected dates.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Room Availability
      </Typography>
      {data.roomsAvailable.map((room, idx) => (
        <Card key={idx} sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {room.roomName}
            </Typography>
            <Divider sx={{ my: 1 }} />
            <Typography variant="body2">Allotment: {room.allotment}</Typography>
            <Typography variant="body2">Bedding: {room.bedding}</Typography>
            <Typography variant="body2">Bathroom: {room.bathroom}</Typography>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};
