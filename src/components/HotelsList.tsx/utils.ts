import { EnrichedApiHotel, Room } from '../../types/booking-api';

/* ------------------------------------------------------------------ */
/* Helper – builds the full image URL (with fallback). */
export const getRoomImage = (hotel: EnrichedApiHotel, room: Room) => {
  const img = hotel.images?.find((i: any) => i.roomCode === room.code);
  if (!img?.path) return ''; // you could point to a placeholder asset here
  return `https://photos.hotelbeds.com/giata/bigger/${img.path}`;
};

export const formatCurrency = (amount: number, currency: string): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};
