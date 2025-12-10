import { z } from 'zod';
import { HotelFilters } from '@/lib/api/hotels';
import { RoomOccupancyConfig } from '@/types/general';

const filterKeys = [
  'hotelName',
  'kind',
  'minStarRating',
  'maxStarRating',
  'minPrice',
  'maxPrice',
  'freeCancellation',
  'mealPlans',
  'features',
  'maxDistanceToCenter',
] as const;

const DEFAULT_OCCUPANCY: RoomOccupancyConfig = [{ adults: 2, children: [] }];

export const searchParamsSchema = z.object({
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  guests: z.string().optional(),
  hotelName: z.string().optional(),
  kind: z.string().optional(),
  minStarRating: z.string().optional(),
  maxStarRating: z.string().optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  freeCancellation: z.string().optional(),
  mealPlans: z.string().optional(),
  features: z.string().optional(),
  maxDistanceToCenter: z.string().optional(),
});

export type ParsedSearchCriteria = {
  regionId: number;
  regionName: string;
  checkIn: string;
  checkOut: string;
  guests: RoomOccupancyConfig;
  filters: HotelFilters;
};

const toDate = (value?: string | null): Date | null => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const normalizeDateRange = (rawCheckIn: string | null, rawCheckOut: string | null) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const checkIn = toDate(rawCheckIn) ?? today;
  const nextDay = new Date(checkIn);
  nextDay.setDate(checkIn.getDate() + 1);
  nextDay.setHours(0, 0, 0, 0);

  const checkOut = toDate(rawCheckOut);
  const safeCheckOut = checkOut && checkOut > checkIn ? checkOut : nextDay;

  return { checkIn, checkOut: safeCheckOut };
};

export const formatDate = (date: Date | null): string => {
  if (!date) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parseGuests = (raw: string | null): RoomOccupancyConfig | null => {
  if (!raw) return null;

  const rooms = raw
    .split('|')
    .map(room => {
      const [adultsPart, childrenPart] = room.split('-');
      const adults = parseInt(adultsPart, 10);
      if (!Number.isFinite(adults) || adults <= 0) return null;

      const children = childrenPart?.length
        ? childrenPart
            .split('.')
            .filter(Boolean)
            .map(age => parseInt(age, 10))
            .filter(Number.isFinite)
        : [];

      return { adults, children };
    })
    .filter((room): room is NonNullable<typeof room> => Boolean(room));

  return rooms.length ? rooms : null;
};

export const serializeGuests = (config: RoomOccupancyConfig): string =>
  config
    .map(room => {
      const childrenPart = room.children?.length ? room.children.join('.') : '';
      return childrenPart ? `${room.adults}-${childrenPart}` : `${room.adults}`;
    })
    .join('|');

const extractFilters = (validated: z.infer<typeof searchParamsSchema>): HotelFilters => {
  const filters: HotelFilters = {};

  filterKeys.forEach(key => {
    const value = validated[key];
    if (value !== undefined && value !== null && value !== '') {
      filters[key] = value;
    }
  });

  return filters;
};

export function parseSearchParams(
  searchParams: URLSearchParams | Record<string, string | undefined> | null,
  regionId: string | number,
  regionName: string,
): ParsedSearchCriteria {
  const paramsObject = searchParams instanceof URLSearchParams ? Object.fromEntries(searchParams.entries()) : (searchParams ?? {});

  const validated = searchParamsSchema.parse(paramsObject);

  const range = normalizeDateRange(validated.checkIn ?? null, validated.checkOut ?? null);
  const guests = parseGuests(validated.guests ?? null) ?? DEFAULT_OCCUPANCY;

  return {
    regionId: typeof regionId === 'number' ? regionId : parseInt(regionId, 10),
    regionName: decodeURIComponent(regionName),
    checkIn: formatDate(range.checkIn),
    checkOut: formatDate(range.checkOut),
    guests,
    filters: extractFilters(validated),
  };
}

export function buildSearchQuery(next: Partial<{ checkIn: string; checkOut: string; guests: RoomOccupancyConfig; filters: HotelFilters }>) {
  const params = new URLSearchParams();

  if (next.checkIn) params.set('checkIn', next.checkIn);
  if (next.checkOut) params.set('checkOut', next.checkOut);
  if (next.guests) params.set('guests', serializeGuests(next.guests));

  Object.entries(next.filters ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });

  return params;
}

export function getFilterKeys() {
  return [...filterKeys];
}
