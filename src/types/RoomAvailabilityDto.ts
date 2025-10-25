export interface RoomAvailabilityDto {
  roomsAvailable: Room[];
}

interface Room {
  allotment: number;
  roomName: string;
  bedding: string;
  bathroom: string;
}
