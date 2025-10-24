import { DescriptionItem } from './general';
import { HotelDto } from './searchResultDto';

/* --------------------------------------------------------------
 * Hotel page dto.
 * -------------------------------------------------------------- */
export interface HotelPageDto extends HotelDto {
  description: DescriptionItem[];
  longitude: number;
  latitude: number;
  amenities: AmenityGroup[];
}

interface AmenityGroup {
  groupName: string;
  features: string[];
}
