export interface RoomAvailabilityDto {
  roomsAvailable: RoomDto[];
}

interface RoomDto {
  roomName: string;
  rates: RateDto[];
  images: string[];
  // Bathroom type
  bathroom: string;
}

interface RateDto {
  allotment: number;
  bedding: string;
  net: string;
}
