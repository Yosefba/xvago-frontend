import { notFound, redirect } from 'next/navigation';
import HotelPage from '@/components/HotelPage/HotelPage';
import { RoomOccupancyConfig } from '@/types/general';
import { slugify } from '@/lib/slugify';
import { getHotelPage } from '@/lib/api/hotels';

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

const parseHotelParam = (raw: string | undefined) => {
  if (!raw) return { id: undefined, slug: undefined };
  const decoded = decodeURIComponent(raw);
  const parts = decoded.split('-');
  if (parts.length < 2) {
    return { id: decoded, slug: undefined };
  }
  const id = parts.pop();
  const slug = parts.join('-');
  return { id, slug };
};

export default async function HotelPageRoute({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; hotelId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const awaitedParams = await params;
  const awaitedSearchParams = await searchParams;

  const rawHotelParam = awaitedParams?.hotelId;
  const { id: hotelId, slug: slugFromUrl } = parseHotelParam(rawHotelParam);

  if (!hotelId) {
    redirect(`/${awaitedParams?.locale || 'en'}`);
  }

  const searchId = typeof awaitedSearchParams.searchId === 'string' ? awaitedSearchParams.searchId : undefined;

  const range = ensureValidDateRange(
    parseDate(typeof awaitedSearchParams.checkIn === 'string' ? awaitedSearchParams.checkIn : null),
    parseDate(typeof awaitedSearchParams.checkOut === 'string' ? awaitedSearchParams.checkOut : null),
  );
  const guests = parseOccupancy(typeof awaitedSearchParams.guests === 'string' ? awaitedSearchParams.guests : null) ?? DEFAULT_OCCUPANCY;

  const numericHotelId = Number(hotelId);
  if (!Number.isFinite(numericHotelId)) {
    notFound();
  }

  const checkIn = formatDate(range.checkIn);
  const checkOut = formatDate(range.checkOut);

  // Single server fetch for hotel data
  const hotelData = await getHotelPage({
    hid: numericHotelId,
    checkin: checkIn,
    checkout: checkOut,
    guests,
  });

  if (!hotelData) {
    notFound();
  }

  // Canonical slug enforcement
  const canonicalSlug = slugify(hotelData.name || `${hotelId}`);
  const sluggedId = `${canonicalSlug}-${hotelId}`;
  if (slugFromUrl !== canonicalSlug) {
    const qs = new URLSearchParams();
    if (checkIn) qs.set('checkIn', checkIn);
    if (checkOut) qs.set('checkOut', checkOut);
    if (guests)
      qs.set(
        'guests',
        guests
          .map(room => {
            const children = room.children?.length ? `-${room.children.join('.')}` : '';
            return `${room.adults}${children}`;
          })
          .join('|'),
      );
    if (searchId) qs.set('searchId', searchId);
    qs.set('hotelName', hotelData.name || '');
    redirect(
      qs.toString() ? `/${awaitedParams?.locale}/hotels/${sluggedId}?${qs.toString()}` : `/${awaitedParams?.locale}/hotels/${sluggedId}`,
    );
  }

  return <HotelPage hotelId={hotelId} checkIn={checkIn} checkOut={checkOut} guests={guests} searchId={searchId} initialHotel={hotelData} />;
}
