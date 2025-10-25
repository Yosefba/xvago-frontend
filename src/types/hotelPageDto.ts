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
}

interface AmenityGroup {
  groupName: string;
  features: string[];
}
