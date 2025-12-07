'use client';

// components/Bookings/BookingCard.tsx
import { useState, useCallback, useMemo } from 'react';
import { Booking, downloadVoucher } from '../../lib/api/bookings';
import { formatDate } from '../../utils/dateHelpers';
import { StatusBadge } from './StatusBadge';
import { CancellationButton } from './CancellationButton';
import { CalendarDays, Download, Hotel, MapPin, Moon, Star, Users, UtensilsCrossed } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useMediaQuery } from '@/hooks/useMediaQuery';

interface BookingCardProps {
  booking: Booking;
  onUpdate: () => void;
}

// Extracted sub-components for reusability
const HotelImage = ({ imageUrl, hotelName, onError }: { imageUrl: string; hotelName: string; onError: () => void }) => {
  return (
    <img
      src={imageUrl}
      alt={hotelName}
      onError={onError}
      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
    />
  );
};

const HotelInfo = ({ booking }: { booking: Booking }) => {
  return (
    <div>
      <h2 className="text-lg font-semibold text-foreground mb-2">{booking.hotel.name}</h2>

      {booking.hotel.starRating > 0 && (
        <div className="flex items-center gap-0.5 mb-3">
          {Array.from({ length: booking.hotel.starRating }).map((_, i) => (
            <Star key={i} className="h-4 w-4 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400" />
          ))}
        </div>
      )}

      <div className="flex items-start gap-1">
        <MapPin className="size-4.5  mt-0.5 shrink-0" strokeWidth={1.5} />
        <p className="text-sm text-muted-foreground leading-relaxed">{booking.hotel.address}</p>
      </div>
    </div>
  );
};

const DateInfo = ({ checkIn, checkOut }: { checkIn: string; checkOut: string }) => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between">
        <span className="text-sm text-muted-foreground font-medium">Check-in</span>
        <span className="text-sm font-semibold text-foreground">{formatDate(checkIn)}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-sm text-muted-foreground font-medium">Check-out</span>
        <span className="text-sm font-semibold text-foreground">{formatDate(checkOut)}</span>
      </div>
    </div>
  );
};

const RoomInfo = ({ room }: { room: Booking['room'] }) => {
  return (
    <div className="p-4 bg-card rounded-xl border">
      <p className={`text-sm font-semibold text-foreground ${room.mealPlan ? 'mb-1' : ''}`}>{room.name}</p>
      {room.mealPlan && (
        <div className="flex items-center gap-1.5">
          <UtensilsCrossed className="w-3.5 h-3.5 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">{room.mealPlan}</p>
        </div>
      )}
    </div>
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
      {
        icon: Moon,
        label: `${numberOfNights} night${numberOfNights > 1 ? 's' : ''}`,
      },
      {
        icon: Hotel,
        label: `${numberOfRooms} room${numberOfRooms > 1 ? 's' : ''}`,
      },
      {
        icon: Users,
        label: `${numberOfGuests} guest${numberOfGuests > 1 ? 's' : ''}`,
      },
    ],
    [numberOfNights, numberOfRooms, numberOfGuests],
  );

  return (
    <div className="flex gap-2 flex-wrap">
      {stats.map((stat, index) => (
        <Badge key={index} variant="outline" className="gap-1.5">
          <stat.icon className="h-3.5 w-3.5" />
          <span>{stat.label}</span>
        </Badge>
      ))}
    </div>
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
  return (
    <div className={cn('rounded-lg bg-card p-4', variant === 'compact' ? 'flex items-center justify-between' : 'min-w-[180px] text-right')}>
      <span className={cn('font-medium text-muted-foreground', variant === 'compact' ? 'text-sm' : 'mb-1 block text-xs')}>
        Total Amount
      </span>
      <span className={cn('font-bold text-foreground', variant === 'compact' ? 'text-xl' : 'text-2xl')}>
        {totalAmount} {currency}
      </span>
    </div>
  );
};

const BookingReference = ({ reference, variant = 'default' }: { reference: string; variant?: 'default' | 'inline' }) => {
  return (
    <div className={variant === 'default' ? 'mt-4 pt-4 border-t' : ''}>
      <span className={`text-xs text-muted-foreground ${variant === 'inline' ? 'mr-2 inline' : 'block mb-1'}`}>
        {variant === 'inline' ? 'Ref:' : 'Booking Reference'}
      </span>
      <span className={`font-semibold text-muted-foreground font-mono inline ${variant === 'default' ? 'text-sm' : 'text-xs'}`}>
        {reference}
      </span>
    </div>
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
  <div className="flex flex-col sm:flex-row  gap-2 flex-wrap">
    {booking.actions.canCancel && <CancellationButton booking={booking} onSuccess={onUpdate} />}
    {booking.actions.canDownloadConfirmation && (
      <Button variant="outline" size="default" onClick={onDownload} disabled={downloading}>
        <Download className=" h-4 w-4" />
        {downloading ? 'Downloading...' : 'Confirmation'}
      </Button>
    )}
  </div>
);

export function BookingCard({ booking, onUpdate }: BookingCardProps) {
  const [downloading, setDownloading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const isMobile = useMediaQuery('(max-width: 767px)');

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

  // Mobile/Vertical Layout
  if (isMobile) {
    return (
      <Card className="shadow-none border rounded-2xl py-0 overflow-hidden gap-0">
        {/* Image */}
        <div className="relative overflow-hidden h-[200px]">
          <HotelImage imageUrl={imageError ? '/placeholder.jpg' : imageUrl} hotelName={booking.hotel.name} onError={handleImageError} />
          <div className="absolute top-3 left-3">
            <StatusBadge booking={booking} />
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <div className="mb-4">
            <HotelInfo booking={booking} />
          </div>

          <div className="border-t border-border" />

          <div className="my-4">
            <DateInfo checkIn={booking.checkIn} checkOut={booking.checkOut} />
          </div>

          <div className="border-t border-border" />

          <div className="my-4">
            <RoomInfo room={booking.room} />
          </div>

          <div className="mb-4">
            <BookingStats
              numberOfNights={booking.numberOfNights}
              numberOfRooms={booking.numberOfRooms}
              numberOfGuests={booking.numberOfGuests}
            />
          </div>

          <div className="mb-4">
            <PriceBox totalAmount={booking.totalAmount} currency={booking.currency} variant="compact" />
          </div>

          <ActionButtons booking={booking} onUpdate={onUpdate} downloading={downloading} onDownload={handleDownloadReceipt} />

          <BookingReference reference={booking.bookingReference} />
        </div>
      </Card>
    );
  }

  // Desktop/Horizontal Layout
  return (
    <Card className="flex flex-row py-0 overflow-hidden rounded-2xl gap-0">
      {/* Image Section */}
      <div className="relative w-80 flex-shrink-0 overflow-hidden">
        <HotelImage imageUrl={imageError ? '/placeholder.jpg' : imageUrl} hotelName={booking.hotel.name} onError={handleImageError} />
        <div className="absolute top-1.5 left-1.5">
          <StatusBadge booking={booking} />
        </div>
      </div>

      {/* Content Section */}
      <div className="flex-1 p-6 flex flex-col">
        {/* Header Row */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1 mr-4">
            <HotelInfo booking={booking} />
          </div>

          <PriceBox totalAmount={booking.totalAmount} currency={booking.currency} />
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* Dates with Icon */}
          <div className="p-4  rounded-xl border">
            <div className="flex items-center gap-2 mb-3">
              <CalendarDays className="h-4 w-4 text-foreground" />
              <span className="text-sm font-semibold text-foreground">Dates</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-xs text-muted-foreground">Check-in</span>
                <span className="text-xs font-semibold text-foreground">{formatDate(booking.checkIn)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-muted-foreground">Check-out</span>
                <span className="text-xs font-semibold text-foreground">{formatDate(booking.checkOut)}</span>
              </div>
            </div>
          </div>

          {/* Room Info */}
          <RoomInfo room={booking.room} />
        </div>

        {/* Stats and Actions Row */}
        <div className="flex justify-between items-center mt-auto">
          <BookingStats
            numberOfNights={booking.numberOfNights}
            numberOfRooms={booking.numberOfRooms}
            numberOfGuests={booking.numberOfGuests}
          />

          <ActionButtons booking={booking} onUpdate={onUpdate} downloading={downloading} onDownload={handleDownloadReceipt} />
        </div>

        <BookingReference reference={booking.bookingReference} variant="inline" />
      </div>
    </Card>
  );
}
