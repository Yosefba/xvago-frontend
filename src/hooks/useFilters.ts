import { useState, useCallback, useMemo } from 'react';
import { HotelFilters } from '../types/searchResultDto';

export function useFilters(initialFilters: HotelFilters = {}) {
  const [filters, setFilters] = useState<HotelFilters>(initialFilters);

  const updateFilter = useCallback(<K extends keyof HotelFilters>(
    key: K,
    value: HotelFilters[K]
  ) => {
    setFilters(prev => {
      // If value is empty string or undefined, remove the filter
      if (!value || value === '') {
        const newFilters = { ...prev };
        delete newFilters[key];
        return newFilters;
      }

      return {
        ...prev,
        [key]: value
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
    setFilters
  };
}
