// src/components/Bookings/BookingCard.tsx
import { useState, useCallback, useMemo } from 'react';
import { Card, Box, Typography, Button, Divider, Stack, Rating, Chip, useMediaQuery, useTheme } from '@mui/material';
import { Download, NightsStay, Hotel as HotelIcon, People, Restaurant, LocationOn, CalendarToday } from '@mui/icons-material';
import { Booking, downloadVoucher } from '../../api/bookings';
import { formatDate } from '../../utils/dateHelpers';
import { StatusBadge } from './StatusBadge';
import { CancellationButton } from './CancellationButton';

interface BookingCardProps {
  booking: Booking;
  onUpdate: () => void;
}

// Extracted sub-components for reusability
const HotelImage = ({ imageUrl, hotelName, onError }: { imageUrl: string; hotelName: string; onError: () => void }) => {
  const theme = useTheme();

  return (
    <Box
      component="img"
      src={imageUrl}
      alt={hotelName}
      onError={onError}
      sx={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        transition: theme.transitions.create('transform', {
          duration: theme.transitions.duration.complex,
        }),
        '&:hover': {
          transform: 'scale(1.05)',
        },
      }}
    />
  );
};

const HotelInfo = ({ booking }: { booking: Booking }) => {
  const theme = useTheme();

  return (
    <Box>
      <Typography
        variant="h6"
        sx={{
          fontWeight: 600,
          color: theme.palette.text.primary,
          mb: 1,
        }}
      >
        {booking.hotel.name}
      </Typography>

      {booking.hotel.starRating > 0 && (
        <Box sx={{ mb: 1.5, flexDirection: 'row', display: 'flex' }}>
          {[...Array(booking.hotel.starRating)].map((_, i) => (
            <Typography key={i} sx={{ color: '#FF8C00', fontSize: { xs: 16, sm: 20 }, textShadow: '0 1px 2px rgba(59, 130, 246, 0.3)' }}>
              ★
            </Typography>
          ))}
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}>
        <LocationOn
          sx={{
            fontSize: '1rem',
            color: theme.palette.text.secondary,
            mt: 0.2,
          }}
        />
        <Typography
          variant="body2"
          sx={{
            color: theme.palette.text.secondary,
            lineHeight: 1.5,
          }}
        >
          {booking.hotel.address}
        </Typography>
      </Box>
    </Box>
  );
};

const DateInfo = ({ checkIn, checkOut }: { checkIn: string; checkOut: string }) => {
  const theme = useTheme();

  return (
    <Stack spacing={1.5}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant="body2" color="text.secondary" fontWeight={theme.typography.fontWeightMedium}>
          Check-in
        </Typography>
        <Typography variant="body2" fontWeight={600} color="text.primary">
          {formatDate(checkIn)}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant="body2" color="text.secondary" fontWeight={theme.typography.fontWeightMedium}>
          Check-out
        </Typography>
        <Typography variant="body2" fontWeight={600} color="text.primary">
          {formatDate(checkOut)}
        </Typography>
      </Box>
    </Stack>
  );
};

const RoomInfo = ({ room }: { room: Booking['room'] }) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        p: 2,
        bgcolor: theme.palette.background.elevated,
        borderRadius: theme.shape.borderRadius,
      }}
    >
      <Typography variant="body2" fontWeight={600} color="text.primary" sx={{ mb: room.mealPlan ? 0.5 : 0 }}>
        {room.name}
      </Typography>
      {room.mealPlan && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Restaurant sx={{ fontSize: '0.875rem', color: theme.palette.text.disabled }} />
          <Typography variant="caption" color="text.secondary">
            {room.mealPlan}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

const BookingStats = ({
  numberOfNights,
  numberOfRooms,
  numberOfGuests,
}: {
  numberOfNights: number;
  numberOfRooms: number;
  numberOfGuests: number;
}) => {
  const stats = useMemo(
    () => [
      { icon: NightsStay, label: `${numberOfNights} night${numberOfNights > 1 ? 's' : ''}` },
      { icon: HotelIcon, label: `${numberOfRooms} room${numberOfRooms > 1 ? 's' : ''}` },
      { icon: People, label: `${numberOfGuests} guest${numberOfGuests > 1 ? 's' : ''}` },
    ],
    [numberOfNights, numberOfRooms, numberOfGuests],
  );

  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      {stats.map((stat, index) => (
        <Chip key={index} icon={<stat.icon />} label={stat.label} size="small" variant="outlined" />
      ))}
    </Box>
  );
};

const PriceBox = ({
  totalAmount,
  currency,
  variant = 'default',
}: {
  totalAmount: number | string;
  currency: string;
  variant?: 'default' | 'compact';
}) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        p: 2,
        bgcolor: theme.palette.background.elevated,
        borderRadius: theme.shape.borderRadius,
        ...(variant === 'compact'
          ? {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }
          : {
              textAlign: 'right',
              minWidth: 180,
            }),
      }}
    >
      <Typography
        variant={variant === 'compact' ? 'body2' : 'caption'}
        color="text.secondary"
        fontWeight={theme.typography.fontWeightMedium}
        sx={{ display: 'block', mb: variant === 'compact' ? 0 : 0.5 }}
      >
        Total Amount
      </Typography>
      <Typography variant={variant === 'compact' ? 'h6' : 'h5'} fontWeight={theme.typography.fontWeightBold} color="text.primary">
        {totalAmount} {currency}
      </Typography>
    </Box>
  );
};

const BookingReference = ({ reference, variant = 'default' }: { reference: string; variant?: 'default' | 'inline' }) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        ...(variant === 'default'
          ? {
              mt: 2,
              pt: 2,
              borderTop: `1px solid ${theme.palette.divider}`,
            }
          : {}),
      }}
    >
      <Typography
        variant="caption"
        sx={{ mr: variant === 'inline' ? 1 : 0, display: variant === 'inline' ? 'inline' : 'block', mb: variant === 'default' ? 0.5 : 0 }}
      >
        {variant === 'inline' ? 'Ref:' : 'Booking Reference'}
      </Typography>
      <Typography
        variant={variant === 'default' ? 'body2' : 'caption'}
        fontWeight={600}
        color="text.secondary"
        sx={{ fontFamily: 'monospace', display: 'inline' }}
      >
        {reference}
      </Typography>
    </Box>
  );
};

const ActionButtons = ({
  booking,
  onUpdate,
  downloading,
  onDownload,
}: {
  booking: Booking;
  onUpdate: () => void;
  downloading: boolean;
  onDownload: () => void;
}) => (
  <Stack direction="row" spacing={1} flexWrap="wrap">
    {booking.actions.canCancel && <CancellationButton booking={booking} onSuccess={onUpdate} />}
    {booking.actions.canDownloadConfirmation && (
      <Button
        variant="outlined"
        size="small"
        startIcon={<Download />}
        onClick={onDownload}
        disabled={downloading}
        sx={{ textTransform: 'none' }}
      >
        {downloading ? 'Downloading...' : 'Confirmation'}
      </Button>
    )}
  </Stack>
);

export function BookingCard({ booking, onUpdate }: BookingCardProps) {
  const [downloading, setDownloading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleDownloadReceipt = useCallback(async () => {
    try {
      setDownloading(true);
      const data = await downloadVoucher(booking.bookingReference);
      // Open the voucher URL in a new tab
      window.open(data.voucherUrl, '_blank');
    } catch (error) {
      console.error('Failed to download confirmation:', error);
      alert('Failed to download confirmation. Please try again.');
    } finally {
      setDownloading(false);
    }
  }, [booking.bookingReference]);

  const handleImageError = useCallback(() => setImageError(true), []);

  const imageUrl = useMemo(() => booking.hotel.images?.[0]?.replace('{size}', 'x500') || '/placeholder.jpg', [booking.hotel.images]);

  const cardStyles = useMemo(
    () => ({
      bgcolor: theme.palette.background.paper,
      border: `1px solid ${theme.palette.divider}`,
      borderRadius: 2,
      overflow: 'hidden',
      transition: theme.transitions.create(['box-shadow'], {
        duration: theme.transitions.duration.standard,
      }),
      '&:hover': {
        boxShadow: theme.shadows[8],
      },
    }),
    [theme],
  );

  // Mobile/Vertical Layout
  if (isMobile) {
    return (
      <Card elevation={0} sx={cardStyles}>
        {/* Image */}
        <Box sx={{ position: 'relative', overflow: 'hidden', height: 200 }}>
          <HotelImage imageUrl={imageError ? '/placeholder.jpg' : imageUrl} hotelName={booking.hotel.name} onError={handleImageError} />
          <Box sx={{ position: 'absolute', top: theme.spacing(1.5), left: theme.spacing(1.5) }}>
            <StatusBadge booking={booking} />
          </Box>
        </Box>

        {/* Content */}
        <Box sx={{ p: 2.5 }}>
          <Box sx={{ mb: 2 }}>
            <HotelInfo booking={booking} />
          </Box>

          <Divider />

          <Box sx={{ my: 2 }}>
            <DateInfo checkIn={booking.checkIn} checkOut={booking.checkOut} />
          </Box>

          <Divider />

          <Box sx={{ my: 2 }}>
            <RoomInfo room={booking.room} />
          </Box>

          <Box sx={{ mb: 2 }}>
            <BookingStats
              numberOfNights={booking.numberOfNights}
              numberOfRooms={booking.numberOfRooms}
              numberOfGuests={booking.numberOfGuests}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <PriceBox totalAmount={booking.totalAmount} currency={booking.currency} variant="compact" />
          </Box>

          <ActionButtons booking={booking} onUpdate={onUpdate} downloading={downloading} onDownload={handleDownloadReceipt} />

          <BookingReference reference={booking.bookingReference} />
        </Box>
      </Card>
    );
  }

  // Desktop/Horizontal Layout
  return (
    <Card elevation={0} sx={{ ...cardStyles, display: 'flex' }}>
      {/* Image Section */}
      <Box sx={{ position: 'relative', width: 320, flexShrink: 0, overflow: 'hidden' }}>
        <HotelImage imageUrl={imageError ? '/placeholder.jpg' : imageUrl} hotelName={booking.hotel.name} onError={handleImageError} />
        <Box sx={{ position: 'absolute', top: theme.spacing(1.5), left: theme.spacing(1.5) }}>
          <StatusBadge booking={booking} />
        </Box>
      </Box>

      {/* Content Section */}
      <Box sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column' }}>
        {/* Header Row */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flex: 1, mr: 2 }}>
            <HotelInfo booking={booking} />
          </Box>

          <PriceBox totalAmount={booking.totalAmount} currency={booking.currency} />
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
          {/* Dates with Icon */}
          <Box
            sx={{
              p: 2,
              bgcolor: theme.palette.background.elevated,
              borderRadius: theme.shape.borderRadius,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <CalendarToday sx={{ fontSize: '1rem', color: theme.palette.text.primary }} />
              <Typography variant="body2" fontWeight={600} color="text.primary">
                Dates
              </Typography>
            </Box>
            <Stack spacing={1}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">
                  Check-in
                </Typography>
                <Typography variant="caption" fontWeight={600} color="text.primary">
                  {formatDate(booking.checkIn)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption" color="text.secondary">
                  Check-out
                </Typography>
                <Typography variant="caption" fontWeight={600} color="text.primary">
                  {formatDate(booking.checkOut)}
                </Typography>
              </Box>
            </Stack>
          </Box>

          {/* Room Info */}
          <RoomInfo room={booking.room} />
        </Box>

        {/* Stats and Actions Row */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto' }}>
          <BookingStats
            numberOfNights={booking.numberOfNights}
            numberOfRooms={booking.numberOfRooms}
            numberOfGuests={booking.numberOfGuests}
          />

          <ActionButtons booking={booking} onUpdate={onUpdate} downloading={downloading} onDownload={handleDownloadReceipt} />
        </Box>

        <BookingReference reference={booking.bookingReference} variant="inline" />
      </Box>
    </Card>
  );
}
