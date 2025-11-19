import { useState, useEffect } from 'react';
import { PrebookResponse, RoomOccupancyConfig } from '../../../types/general';

interface UsePrebookParams {
  rateHash: string;
  guests: RoomOccupancyConfig;
  prebook: (input: { hash: string; roomOccupancy: RoomOccupancyConfig }) => Promise<PrebookResponse>;
}

interface UsePrebookReturn {
  prebookData: PrebookResponse | null;
  isLoading: boolean;
  error: string | null;
}

/**
 * Custom hook to handle the prebook process
 */
export const usePrebook = ({
  rateHash,
  guests,
  prebook,
}: UsePrebookParams): UsePrebookReturn => {
  const [prebookData, setPrebookData] = useState<PrebookResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializePrebook = async () => {
      setIsLoading(true);
      setError(null);
      setPrebookData(null);

      try {
        console.log('[usePrebook] Starting prebook for hash:', rateHash);
        const prebookResponse = await prebook({ hash: rateHash, roomOccupancy: guests });
        setPrebookData(prebookResponse);
        console.log('[usePrebook] Prebook successful');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load booking details';
        console.error('[usePrebook] Prebook error:', err);
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    initializePrebook();
  }, [rateHash, guests, prebook]);

  return { prebookData, isLoading, error };
};
