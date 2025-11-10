// src/components/Bookings/BookingCard.tsx
import { useState } from 'react';
import { Card, Box, Typography, Button, Divider, Stack, Rating, Chip, useMediaQuery, useTheme } from '@mui/material';
import { Download, NightsStay, Hotel as HotelIcon, People, Restaurant, LocationOn, CalendarToday } from '@mui/icons-material';
import { Booking, downloadReceipt } from '../../api/bookings';
import { formatDate } from '../../utils/dateHelpers';
import { StatusBadge } from './StatusBadge';
import { CancellationButton } from './CancellationButton';

interface BookingCardProps {
  booking: Booking;
  onUpdate: () => void;
}

export function BookingCard({ booking, onUpdate }: BookingCardProps) {
  const [downloading, setDownloading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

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

  const imageUrl = booking.hotel.images?.[0]?.replace('{size}', 'x500') || '/placeholder.jpg';

  // Mobile/Vertical Layout
  if (isMobile) {
    return (
      <Card
        elevation={0}
        sx={{
          bgcolor: '#fff',
          border: '1px solid #e4e4e7',
          borderRadius: 2,
          overflow: 'hidden',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
          },
        }}
      >
        {/* Image */}
        <Box sx={{ position: 'relative', overflow: 'hidden' }}>
          <Box
            component="img"
            src={imageError ? '/placeholder.jpg' : imageUrl}
            alt={booking.hotel.name}
            onError={() => setImageError(true)}
            sx={{
              width: '100%',
              height: 200,
              objectFit: 'cover',
              transition: 'transform 0.3s ease',
              '&:hover': {
                transform: 'scale(1.05)',
              },
            }}
          />
          <Box sx={{ position: 'absolute', top: 12, left: 12 }}>
            <StatusBadge booking={booking} />
          </Box>
        </Box>

        {/* Content */}
        <Box sx={{ p: 2.5 }}>
          {/* Hotel Info */}
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              fontSize: '1.125rem',
              color: '#18181b',
              mb: 1,
            }}
          >
            {booking.hotel.name}
          </Typography>

          {booking.hotel.starRating > 0 && (
            <Box sx={{ mb: 1.5 }}>
              <Rating value={booking.hotel.starRating} readOnly size="small" />
            </Box>
          )}

          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, mb: 2 }}>
            <LocationOn sx={{ fontSize: '1rem', color: '#a1a1aa', mt: 0.2 }} />
            <Typography variant="body2" sx={{ color: '#71717a', fontSize: '0.875rem', lineHeight: 1.5 }}>
              {booking.hotel.address}
            </Typography>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Dates */}
          <Stack spacing={1.5} sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" sx={{ color: '#71717a', fontWeight: 500 }}>
                Check-in
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#18181b' }}>
                {formatDate(booking.checkIn)}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" sx={{ color: '#71717a', fontWeight: 500 }}>
                Check-out
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#18181b' }}>
                {formatDate(booking.checkOut)}
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ my: 2 }} />

          {/* Room Info */}
          <Box
            sx={{
              p: 2,
              bgcolor: '#f9fafb',
              borderRadius: 1.5,
              mb: 2,
              border: '1px solid #f3f4f6',
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#18181b', mb: 0.5 }}>
              {booking.room.name}
            </Typography>
            {booking.room.mealPlan && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Restaurant sx={{ fontSize: '0.875rem', color: '#a1a1aa' }} />
                <Typography variant="caption" sx={{ color: '#71717a' }}>
                  {booking.room.mealPlan}
                </Typography>
              </Box>
            )}
          </Box>

          {/* Stats */}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
            <Chip
              icon={<NightsStay />}
              label={`${booking.numberOfNights} night${booking.numberOfNights > 1 ? 's' : ''}`}
              size="small"
              variant="outlined"
              sx={{ borderColor: '#e4e4e7', color: '#52525b' }}
            />
            <Chip
              icon={<HotelIcon />}
              label={`${booking.numberOfRooms} room${booking.numberOfRooms > 1 ? 's' : ''}`}
              size="small"
              variant="outlined"
              sx={{ borderColor: '#e4e4e7', color: '#52525b' }}
            />
            <Chip
              icon={<People />}
              label={`${booking.numberOfGuests} guest${booking.numberOfGuests > 1 ? 's' : ''}`}
              size="small"
              variant="outlined"
              sx={{ borderColor: '#e4e4e7', color: '#52525b' }}
            />
          </Box>

          {/* Price */}
          <Box
            sx={{
              p: 2,
              bgcolor: '#f9fafb',
              borderRadius: 1.5,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2,
              border: '1px solid #f3f4f6',
            }}
          >
            <Typography variant="body2" sx={{ color: '#71717a', fontWeight: 500 }}>
              Total Amount
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700, color: '#18181b' }}>
              {booking.totalAmount} {booking.currency}
            </Typography>
          </Box>

          {/* Actions */}
          <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
            {booking.actions.canCancel && <CancellationButton booking={booking} onSuccess={onUpdate} />}
            {booking.actions.canDownloadReceipt && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<Download />}
                onClick={handleDownloadReceipt}
                disabled={downloading}
                sx={{
                  textTransform: 'none',
                  borderColor: '#e4e4e7',
                  color: '#52525b',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#d4d4d8',
                    bgcolor: '#f9fafb',
                  },
                }}
              >
                {downloading ? 'Downloading...' : 'Receipt'}
              </Button>
            )}
          </Stack>

          {/* Booking Reference */}
          <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid #f3f4f6' }}>
            <Typography variant="caption" sx={{ color: '#a1a1aa', display: 'block', mb: 0.5 }}>
              Booking Reference
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#52525b', fontFamily: 'monospace' }}>
              {booking.bookingReference}
            </Typography>
          </Box>
        </Box>
      </Card>
    );
  }

  // Desktop/Horizontal Layout
  return (
    <Card
      elevation={0}
      sx={{
        bgcolor: '#fff',
        border: '1px solid #e4e4e7',
        borderRadius: 2,
        overflow: 'hidden',
        display: 'flex',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          boxShadow: '0 12px 32px rgba(0,0,0,0.1)',
        },
      }}
    >
      {/* Image Section */}
      <Box sx={{ position: 'relative', width: 280, flexShrink: 0, overflow: 'hidden' }}>
        <Box
          component="img"
          src={imageError ? '/placeholder.jpg' : imageUrl}
          alt={booking.hotel.name}
          onError={() => setImageError(true)}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s ease',
            '&:hover': {
              transform: 'scale(1.1)',
            },
          }}
        />
        <Box sx={{ position: 'absolute', top: 12, left: 12 }}>
          <StatusBadge booking={booking} />
        </Box>
      </Box>

      {/* Content Section */}
      <Box sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column' }}>
        {/* Header Row */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flex: 1, mr: 2 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                fontSize: '1.25rem',
                color: '#18181b',
                mb: 0.5,
              }}
            >
              {booking.hotel.name}
            </Typography>
            {booking.hotel.starRating > 0 && <Rating value={booking.hotel.starRating} readOnly size="small" sx={{ mb: 1 }} />}
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}>
              <LocationOn sx={{ fontSize: '1rem', color: '#a1a1aa', mt: 0.2 }} />
              <Typography variant="body2" sx={{ color: '#71717a', fontSize: '0.875rem', lineHeight: 1.5 }}>
                {booking.hotel.address}
              </Typography>
            </Box>
          </Box>

          {/* Price Box */}
          <Box
            sx={{
              minWidth: 180,
              p: 2,
              bgcolor: '#f9fafb',
              borderRadius: 1.5,
              border: '1px solid #f3f4f6',
              textAlign: 'right',
              transition: 'all 0.2s ease',
            }}
          >
            <Typography variant="caption" sx={{ color: '#71717a', display: 'block', mb: 0.5 }}>
              Total Amount
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#18181b' }}>
              {booking.totalAmount} {booking.currency}
            </Typography>
          </Box>
        </Box>

        {/* Info Grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 2,
            mb: 2,
          }}
        >
          {/* Dates */}
          <Box>
            <Box
              sx={{
                p: 2,
                bgcolor: '#f9fafb',
                borderRadius: 1.5,
                border: '1px solid #f3f4f6',
                height: '100%',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <CalendarToday sx={{ fontSize: '1rem', color: '#a1a1aa' }} />
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#18181b' }}>
                  Dates
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" sx={{ color: '#71717a' }}>
                  Check-in
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 600, color: '#18181b' }}>
                  {formatDate(booking.checkIn)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" sx={{ color: '#71717a' }}>
                  Check-out
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 600, color: '#18181b' }}>
                  {formatDate(booking.checkOut)}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Room Info */}
          <Box>
            <Box
              sx={{
                p: 2,
                bgcolor: '#f9fafb',
                borderRadius: 1.5,
                border: '1px solid #f3f4f6',
                height: '100%',
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#18181b', mb: 1 }}>
                {booking.room.name}
              </Typography>
              {booking.room.mealPlan && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Restaurant sx={{ fontSize: '0.875rem', color: '#a1a1aa' }} />
                  <Typography variant="caption" sx={{ color: '#71717a' }}>
                    {booking.room.mealPlan}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Box>

        {/* Stats and Actions Row */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto' }}>
          {/* Stats */}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip
              icon={<NightsStay />}
              label={`${booking.numberOfNights} night${booking.numberOfNights > 1 ? 's' : ''}`}
              size="small"
              variant="outlined"
              sx={{ borderColor: '#e4e4e7', color: '#52525b' }}
            />
            <Chip
              icon={<HotelIcon />}
              label={`${booking.numberOfRooms} room${booking.numberOfRooms > 1 ? 's' : ''}`}
              size="small"
              variant="outlined"
              sx={{ borderColor: '#e4e4e7', color: '#52525b' }}
            />
            <Chip
              icon={<People />}
              label={`${booking.numberOfGuests} guest${booking.numberOfGuests > 1 ? 's' : ''}`}
              size="small"
              variant="outlined"
              sx={{ borderColor: '#e4e4e7', color: '#52525b' }}
            />
          </Box>

          {/* Actions */}
          <Stack direction="row" spacing={1}>
            {booking.actions.canCancel && <CancellationButton booking={booking} onSuccess={onUpdate} />}
            {booking.actions.canDownloadReceipt && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<Download />}
                onClick={handleDownloadReceipt}
                disabled={downloading}
                sx={{
                  textTransform: 'none',
                  borderColor: '#e4e4e7',
                  color: '#52525b',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#d4d4d8',
                    bgcolor: '#f9fafb',
                  },
                }}
              >
                {downloading ? 'Downloading...' : 'Receipt'}
              </Button>
            )}
          </Stack>
        </Box>

        {/* Booking Reference at bottom */}
        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid #f3f4f6' }}>
          <Typography variant="caption" sx={{ color: '#a1a1aa', mr: 1 }}>
            Ref:
          </Typography>
          <Typography variant="caption" sx={{ fontWeight: 600, color: '#52525b', fontFamily: 'monospace' }}>
            {booking.bookingReference}
          </Typography>
        </Box>
      </Box>
    </Card>
  );
}
