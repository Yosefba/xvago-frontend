export interface RoomAvailabilityDto {
  roomsAvailable: RoomDto[];
}

interface RoomDto {
  roomName: string;
  rates: RateDto[];
  images: string[];
  bathroom: string;
}

interface RateDto {
  hash: string;
  allotment: number;
  bedding: string;
  net: string;
}
