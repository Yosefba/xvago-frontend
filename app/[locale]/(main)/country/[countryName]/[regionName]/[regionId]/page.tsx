import { hotelsSearch } from '@/lib/api/hotels';
import { RoomOccupancyConfig } from '@/types/general';
import RegionSearchClient from './RegionSearchClient';

const DEFAULT_OCCUPANCY: RoomOccupancyConfig = [{ adults: 2, children: [] }];

const parseDate = (value: string | null): Date | null => {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const ensureValidDateRange = (checkIn: Date | null, checkOut: Date | null) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const safeCheckIn = checkIn ?? today;

  const nextDay = new Date(safeCheckIn);
  nextDay.setDate(safeCheckIn.getDate() + 1);
  nextDay.setHours(0, 0, 0, 0);

  const safeCheckOut = checkOut && checkOut > safeCheckIn ? checkOut : nextDay;
  return { checkIn: safeCheckIn, checkOut: safeCheckOut };
};

const formatDate = (date: Date | null) => {
  if (!date) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseOccupancy = (raw: string | null): RoomOccupancyConfig | null => {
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
            .filter(part => part !== '')
            .map(age => parseInt(age, 10))
            .filter(Number.isFinite)
        : [];

      return { adults, children };
    })
    .filter((room): room is NonNullable<typeof room> => Boolean(room));

  return rooms.length ? rooms : null;
};

/**
 * RegionSearchPage - Server Component for SEO
 * Fetches initial hotel results on the server for better SEO and performance
 * Passes data to RegionSearchClient for client-side interactivity (filters, pagination)
 *
 * Route: /[locale]/country/[countryName]/[regionName]/[regionId]
 * Example: /en/country/Greece/Crete/12345
 */
export default async function RegionSearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ regionName: string; regionId: string }>;
  searchParams: Promise<{ checkIn?: string; checkOut?: string; guests?: string }>;
}) {
  const { regionName, regionId } = await params;
  const awaitedSearchParams = await searchParams;

  // Parse dates and occupancy on the server
  const range = ensureValidDateRange(
    parseDate(awaitedSearchParams.checkIn ?? null),
    parseDate(awaitedSearchParams.checkOut ?? null),
  );
  const guests = parseOccupancy(awaitedSearchParams.guests ?? null) ?? DEFAULT_OCCUPANCY;

  const checkIn = formatDate(range.checkIn);
  const checkOut = formatDate(range.checkOut);

  // Fetch initial hotel results on the server for SEO
  const searchMetadata = {
    region_id: parseInt(regionId, 10),
    region_name: decodeURIComponent(regionName),
    check_in: checkIn,
    check_out: checkOut,
    guests: guests,
  };

  const initialData = await hotelsSearch(searchMetadata);

  // Return client component with server-fetched data
  return (
    <RegionSearchClient
      regionId={parseInt(regionId, 10)}
      regionName={decodeURIComponent(regionName)}
      initialData={initialData}
    />
  );
}
