import { useState, useEffect, useRef } from 'react';
import { http } from '../../api/client';
import { SearchOption, SuggestResponse } from './types';

export const useHotelSearch = () => {
  const [inputValue, setInputValue] = useState('');
  const [options, setOptions] = useState<SearchOption[]>([]);
  const [loading, setLoading] = useState(false);
  const debounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    // Clear previous timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Don't search if input is too short
    if (inputValue.length < 2) {
      setOptions([]);
      return;
    }

    // Debounce the search
    debounceTimerRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await http.post<SuggestResponse>('/hotels/suggest', {
          query: inputValue,
          language: 'en',
        });

        if (response.data.success) {
          const { destinations, hotels } = response.data.data;

          const mappedOptions: SearchOption[] = [
            ...destinations.map(dest => ({ ...dest, type: 'destination' as const })),
            ...hotels.map(hotel => ({ ...hotel, type: 'hotel' as const })),
          ];

          setOptions(mappedOptions);
        }
      } catch (error) {
        console.error('Error fetching suggestions:', error);
        setOptions([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [inputValue]);

  const resetSearch = () => {
    setInputValue('');
    setOptions([]);
  };

  return {
    inputValue,
    setInputValue,
    options,
    loading,
    resetSearch,
  };
};
