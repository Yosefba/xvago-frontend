export interface DescriptionItem {
  title: string;
  paragraphs: string[];
}

export type RoomOccupancyConfig = RoomOccupancy[];

interface RoomOccupancy {
  adults: number;
  children: number[];
}

export interface SearchStatus {
  searchId: string;
  status: 'processing' | 'completed' | 'failed';
  progress?: number; // percentage if available
  message?: string;
  totalResults?: number;
  estimatedTimeRemaining?: number;
}

export interface SearchResponse {
  searchId: string;
  status: 'accepted';
  message: string;
}
