'use client';

import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { useSearch } from '@/contexts/SearchContext';
import HotelPage from '@/components/HotelPage/HotelPage';

export default function HotelPageRoute() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const hotelId = params?.hotelId as string;
  const searchId = searchParams?.get('searchId') || undefined;

  const { occupancy, getCheckInString, getCheckOutString } = useSearch();
  const checkIn = getCheckInString() ?? '';
  const checkOut = getCheckOutString() ?? '';

  // Navigate to payment page with rateHash
  const handleBook = (rateHash: string) => {
    router.push(`/hotels/${hotelId}/payment?rateHash=${rateHash}`);
  };

  return (
    <HotelPage
      hotelId={hotelId}
      checkIn={checkIn}
      checkOut={checkOut}
      guests={occupancy}
      searchId={searchId}
      onBook={handleBook}
    />
  );
}
