export interface DescriptionItem {
  title: string;
  paragraphs: string[];
}

export type RoomOccupancyConfig = RoomOccupancy[];

interface RoomOccupancy {
  adults: number;
  children: number[];
}
