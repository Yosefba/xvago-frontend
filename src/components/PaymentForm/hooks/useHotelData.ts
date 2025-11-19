import { useState, useEffect } from 'react';
import { HotelPageDto } from '../../../types/hotelPageDto';
import { RoomOccupancyConfig } from '../../../types/general';
import { getHotelPage } from '../../../api/hotelApi';

interface UseHotelDataParams {
  hotelId: string;
  checkIn: string;
  checkOut: string;
  guests: RoomOccupancyConfig;
}

interface UseHotelDataReturn {
  hotelData: HotelPageDto | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Custom hook to fetch and manage hotel data
 */
export const useHotelData = ({
  hotelId,
  checkIn,
  checkOut,
  guests,
}: UseHotelDataParams): UseHotelDataReturn => {
  const [hotelData, setHotelData] = useState<HotelPageDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHotelData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const hid = Number(hotelId);
        const hotel = await getHotelPage({ hid, checkin: checkIn, checkout: checkOut, guests });
        setHotelData(hotel);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load hotel details';
        console.error('[useHotelData] Hotel fetch error:', err);
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHotelData();
  }, [hotelId, checkIn, checkOut, guests]);

  return { hotelData, isLoading, error };
};
