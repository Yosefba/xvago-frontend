import { DescriptionItem } from './general';
import { HotelDto } from './searchResultDto';

/* --------------------------------------------------------------
 * Hotel page dto.
 * -------------------------------------------------------------- */
export interface HotelPageDto {
  description: DescriptionItem[];
  longitude: number;
  latitude: number;
  amenities: AmenityGroup[];

  /** Supplier‑wide identifier (string, kept for later detail calls). */
  id: string;

  /** Numeric identifier – often useful for DB indexing, but optional. */
  hid: number;

  /** Hotel name the UI may show. */
  name?: string;

  images: string[];

  starRating: number;

  address: string;

  /** Processed metapolicies from backend - only present when hasAnyPolicies is true */
  metapolicies?: ProcessedMetapolicies;

  /** Additional information about the hotel */
  extraInfo?: any;

  /** Points of interest near the hotel, grouped by type */
  pointsOfInterest?: Record<string, PoiItem[]>;
}

export interface ProcessedMetapolicies {
  policies: Array<{
    type: string; // e.g., "parking", "internet", "meal"
    description: string; // Pre-formatted text ready to display
  }>;
  hasAnyPolicies: boolean;
}

interface AmenityGroup {
  groupName: string;
  features: string[];
}

interface PoiItem {
  name: string;
  distance: number;
}
