import { EnrichedApiHotel, Room } from "../../types/booking-api";

export const categoryCodeToRating = (categoryCode: string): number => {
  switch (categoryCode) {
    case "5EST":
      return 5;
    case "4EST":
      return 4;
    case "3EST":
      return 3;
    case "2EST":
      return 2;
    case "1EST":
      return 1;
    default:
      return 0; // or handle as needed
  }
};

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

