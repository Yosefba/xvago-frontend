// hooks/useFilters.ts
import { useState, useCallback, useMemo, useEffect } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { HotelFilters } from '../lib/api/hotels';

interface UseFiltersOptions {
  initialFilters?: HotelFilters;
  syncWithUrl?: boolean;
  readFromUrlOnInit?: boolean; // Whether to read filters from URL on initialization (default: true)
}

// Type guard to check if the options is UseFiltersOptions
function isUseFiltersOptions(options: UseFiltersOptions | HotelFilters): options is UseFiltersOptions {
  return 'syncWithUrl' in options || 'initialFilters' in options || 'readFromUrlOnInit' in options;
}

/**
 * Hook to manage hotel search filters with optional URL synchronization
 *
 * @param options - Configuration options or initial filters
 * @returns Filter state and management functions
 */
export function useFilters(options: UseFiltersOptions | HotelFilters = {}) {
  // Support both old API (just filters object) and new API (options object)
  const parsedOptions: UseFiltersOptions = isUseFiltersOptions(options)
    ? options
    : { initialFilters: options, syncWithUrl: false };

  const { initialFilters = {}, syncWithUrl = false, readFromUrlOnInit = true } = parsedOptions;

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Initialize filters from URL params if syncing
  const getInitialFilters = (): HotelFilters => {
    if (syncWithUrl && readFromUrlOnInit && searchParams) {
      const filtersFromUrl: HotelFilters = {};

      const kind = searchParams.get('kind');
      if (kind) filtersFromUrl.kind = kind;

      const minStarRating = searchParams.get('minStarRating');
      if (minStarRating) filtersFromUrl.minStarRating = minStarRating;

      const maxStarRating = searchParams.get('maxStarRating');
      if (maxStarRating) filtersFromUrl.maxStarRating = maxStarRating;

      const minPrice = searchParams.get('minPrice');
      if (minPrice) filtersFromUrl.minPrice = minPrice;

      const maxPrice = searchParams.get('maxPrice');
      if (maxPrice) filtersFromUrl.maxPrice = maxPrice;

      const freeCancellation = searchParams.get('freeCancellation');
      if (freeCancellation) filtersFromUrl.freeCancellation = freeCancellation;

      const mealPlans = searchParams.get('mealPlans');
      if (mealPlans) filtersFromUrl.mealPlans = mealPlans;

      const features = searchParams.get('features');
      if (features) filtersFromUrl.features = features;

      const maxDistanceToCenter = searchParams.get('maxDistanceToCenter');
      if (maxDistanceToCenter) filtersFromUrl.maxDistanceToCenter = maxDistanceToCenter;

      const hotelName = searchParams.get('hotelName');
      if (hotelName) filtersFromUrl.hotelName = hotelName;

      const hasFiltersInUrl = Object.keys(filtersFromUrl).length > 0;
      return hasFiltersInUrl ? filtersFromUrl : initialFilters;
    }
    return initialFilters;
  };

  const [filters, setFilters] = useState<HotelFilters>(getInitialFilters);

  // Sync filters to URL params whenever they change
  useEffect(() => {
    if (syncWithUrl && router && pathname) {
      const newParams = new URLSearchParams(searchParams?.toString() || '');

      // Remove all filter params first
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
      ];
      filterKeys.forEach(key => newParams.delete(key));

      // Add current filter values
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          newParams.set(key, String(value));
        }
      });

      // Use replace to avoid cluttering history
      const newUrl = newParams.toString() ? `${pathname}?${newParams.toString()}` : pathname;
      router.replace(newUrl, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, syncWithUrl, router, pathname]);

  const updateFilter = useCallback(<K extends keyof HotelFilters>(key: K, value: HotelFilters[K]) => {
    setFilters(prev => {
      // If value is empty string or undefined, remove the filter
      if (!value || value === '') {
        const newFilters = { ...prev };
        delete newFilters[key];
        return newFilters;
      }

      return {
        ...prev,
        [key]: value,
      };
    });
  }, []);

  const removeFilter = useCallback((key: keyof HotelFilters) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
  }, []);

  const hasFilters = useMemo(() => Object.keys(filters).length > 0, [filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;

    // Count each filter type
    if (filters.kind) count++;
    if (filters.minStarRating || filters.maxStarRating) count++;
    if (filters.minPrice || filters.maxPrice) count++;
    if (filters.freeCancellation === 'true') count++;
    if (filters.mealPlans) count += filters.mealPlans.split(',').filter(m => m).length;
    if (filters.features) count += filters.features.split(',').filter(f => f).length;
    if (filters.maxDistanceToCenter) count++;

    return count;
  }, [filters]);

  return {
    filters,
    updateFilter,
    removeFilter,
    clearFilters,
    hasFilters,
    activeFilterCount,
    setFilters,
  };
}
