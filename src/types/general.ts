export interface DescriptionItem {
  title: string;
  paragraphs: string[];
}

export type RoomOccupancyConfig = RoomOccupancy[];

export interface RoomOccupancy {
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

export interface TaxNotIncluded {
  name: string;
  amount: string;
  currency: string;
}

export interface PrebookResponse {
  // Unique ID to retrieve cached rate
  prebookId: string;

  // Display information
  rate: {
    amount: string;
    currency: string;
    roomName: string;
    meal: string;
    hasBreakfast: boolean;
    priceChanged: boolean;
    taxesNotIncluded: TaxNotIncluded[];
  };

  // Hotel information
  hotel: {
    name: string;
    address: string | null;
    starRating: number;
    image: string | null;
  };

  // Cancellation info
  cancellation: {
    freeCancellationBefore: string | null;
    policies: CancellationPolicySummary[];
  };

  // Metadata
  expiresAt: string;
  expiresInMinutes: number;
}

export interface CancellationPolicySummary {
  startAt: string | null;
  endAt: string | null;
  amountCharge: string;
  amountShow: string;
}
