// src/components/Bookings/BookingCard.tsx
import React, { useState } from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Box,
  Button,
  Divider,
  Stack,
  Rating,
  Chip,
  IconButton,
  Collapse,
  useTheme,
} from '@mui/material';
import { Download, SupportAgent, NightsStay, Hotel as HotelIcon, People, Restaurant, ExpandMore, LocationOn } from '@mui/icons-material';
import { Booking, downloadReceipt } from '../../api/bookings';
import { formatDate } from '../../utils/dateHelpers';
import { StatusBadge } from './StatusBadge';
import { CancellationButton } from './CancellationButton';

interface BookingCardProps {
  booking: Booking;
  onUpdate: () => void;
}

export function BookingCard({ booking, onUpdate }: BookingCardProps) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadReceipt = async () => {
    try {
      setDownloading(true);
      const blob = await downloadReceipt(booking.bookingReference);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${booking.bookingReference}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to download receipt:', error);
      alert('Failed to download receipt. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        transition: 'all 0.3s ease',
        '&:hover': {
          boxShadow: theme.shadows[8],
          transform: 'translateY(-4px)',
          borderColor: 'primary.main',
        },
      }}
    >
      {/* Hotel Image */}
      <CardMedia
        component="img"
        height="200"
        image={booking.hotel.images?.[0]?.replace('{size}', 'x500') || '/placeholder.jpg'}
        alt={booking.hotel.name}
        sx={{
          objectFit: 'cover',
          bgcolor: 'action.hover',
        }}
        onError={(e: any) => {
          e.target.src = '/placeholder.jpg';
        }}
      />

      <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
        {/* Status Badge */}
        <Box sx={{ mb: 2 }}>
          <StatusBadge booking={booking} />
        </Box>

        {/* Hotel Info */}
        <Typography variant="h6" component="h3" fontWeight={600} gutterBottom>
          {booking.hotel.name}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Rating value={booking.hotel.starRating || 0} readOnly size="small" />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, mb: 2 }}>
          <LocationOn sx={{ fontSize: '1rem', color: 'text.secondary', mt: 0.25 }} />
          <Typography variant="body2" color="text.secondary">
            {booking.hotel.address}
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Dates */}
        <Stack spacing={1.5}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Check-in:
            </Typography>
            <Typography variant="body2" fontWeight={600}>
              {formatDate(booking.checkIn)}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Check-out:
            </Typography>
            <Typography variant="body2" fontWeight={600}>
              {formatDate(booking.checkOut)}
            </Typography>
          </Box>
        </Stack>

        <Divider sx={{ my: 2 }} />

        {/* Room Info */}
        <Box
          sx={{
            p: 1.5,
            bgcolor: 'action.hover',
            borderRadius: 1.5,
            mb: 2,
          }}
        >
          <Typography variant="body2" fontWeight={600} gutterBottom>
            {booking.room.name}
          </Typography>
          {booking.room.mealPlan && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Restaurant sx={{ fontSize: '0.875rem', color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {booking.room.mealPlan}
              </Typography>
            </Box>
          )}
        </Box>

        {/* Stats */}
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
          <Chip icon={<NightsStay />} label={`${booking.numberOfNights} nights`} size="small" variant="outlined" />
          <Chip icon={<HotelIcon />} label={`${booking.numberOfRooms} room(s)`} size="small" variant="outlined" />
          <Chip icon={<People />} label={`${booking.numberOfGuests} guest(s)`} size="small" variant="outlined" />
        </Box>

        {/* Price */}
        <Box
          sx={{
            p: 1.5,
            bgcolor: theme => theme.palette.mode === 'light' ? 'rgba(25, 118, 210, 0.08)' : 'rgba(144, 202, 249, 0.16)',
            borderRadius: 1.5,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            border: 1,
            borderColor: theme => theme.palette.mode === 'light' ? 'rgba(25, 118, 210, 0.2)' : 'rgba(144, 202, 249, 0.3)',
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Total Amount:
          </Typography>
          <Typography variant="h6" fontWeight={700} color="primary.main">
            {booking.totalAmount} {booking.currency}
          </Typography>
        </Box>

        {/* Expandable Booking Reference */}
        <Box sx={{ mt: 2 }}>
          <Button
            size="small"
            onClick={() => setExpanded(!expanded)}
            endIcon={
              <ExpandMore
                sx={{
                  transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.3s',
                }}
              />
            }
            sx={{ textTransform: 'none', color: 'text.secondary' }}
          >
            Booking Details
          </Button>
          <Collapse in={expanded}>
            <Box sx={{ mt: 1, p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
              <Typography variant="caption" color="text.secondary">
                Booking Reference:
              </Typography>
              <Typography variant="body2" fontWeight={600}>
                {booking.bookingReference}
              </Typography>
            </Box>
          </Collapse>
        </Box>
      </CardContent>

      {/* Actions */}
      <CardActions sx={{ p: 2.5, pt: 0, gap: 1, flexWrap: 'wrap' }}>
        {booking.actions.canCancel && <CancellationButton booking={booking} onSuccess={onUpdate} />}
        {booking.actions.canDownloadReceipt && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<Download />}
            onClick={handleDownloadReceipt}
            disabled={downloading}
            sx={{ textTransform: 'none' }}
          >
            {downloading ? 'Downloading...' : 'Receipt'}
          </Button>
        )}
        <Button variant="outlined" size="small" startIcon={<SupportAgent />} sx={{ textTransform: 'none' }}>
          Support
        </Button>
      </CardActions>
    </Card>
  );
}
