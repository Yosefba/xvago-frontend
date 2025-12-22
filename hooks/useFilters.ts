// hooks/useFilters.ts
import { useCallback, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { HotelFilters } from '../lib/api/hotels';
import { getFilterKeys } from '@/lib/search/params';

interface UseFiltersOptions {
  initialFilters?: HotelFilters;
  syncWithUrl?: boolean;
  readFromUrlOnInit?: boolean;
}

function isUseFiltersOptions(options: UseFiltersOptions | HotelFilters): options is UseFiltersOptions {
  return 'syncWithUrl' in options || 'initialFilters' in options || 'readFromUrlOnInit' in options;
}

const buildUrl = (pathname: string, params: URLSearchParams) => {
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
};

const filterKeys = getFilterKeys();

export function useFilters(options: UseFiltersOptions | HotelFilters = {}) {
  const parsedOptions: UseFiltersOptions = isUseFiltersOptions(options) ? options : { initialFilters: options, syncWithUrl: false };

  const { initialFilters = {}, syncWithUrl = false, readFromUrlOnInit = true } = parsedOptions;

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [localFilters, setLocalFilters] = useState<HotelFilters>(initialFilters);

  const filtersFromUrl = useMemo(() => {
    if (!syncWithUrl) return null;
    if (!readFromUrlOnInit && !searchParams?.toString()) return initialFilters;

    const current = Object.fromEntries(searchParams?.entries() ?? []);
    const extracted: HotelFilters = {};

    filterKeys.forEach(key => {
      const value = current[key];
      if (value !== undefined && value !== null && value !== '') {
        extracted[key as keyof HotelFilters] = value;
      }
    });

    return Object.keys(extracted).length ? extracted : initialFilters;
  }, [initialFilters, readFromUrlOnInit, searchParams, syncWithUrl]);

  const filters = syncWithUrl ? (filtersFromUrl ?? {}) : localFilters;

  const updateFilter = useCallback(
    <K extends keyof HotelFilters>(key: K, value: HotelFilters[K]) => {
      if (syncWithUrl) {
        const next = new URLSearchParams(searchParams ?? undefined);

        if (value === undefined || value === null || value === '') {
          next.delete(key as string);
        } else {
          next.set(key as string, String(value));
        }

        router.replace(buildUrl(pathname, next), { scroll: false });
        return;
      }

      setLocalFilters(prev => {
        if (!value || value === '') {
          const nextFilters = { ...prev };
          delete nextFilters[key];
          return nextFilters;
        }
        return { ...prev, [key]: value };
      });
    },
    [pathname, router, searchParams, syncWithUrl],
  );

  const removeFilter = useCallback((key: keyof HotelFilters) => updateFilter(key, undefined as never), [updateFilter]);

  const clearFilters = useCallback(() => {
    if (syncWithUrl) {
      const next = new URLSearchParams(searchParams ?? undefined);
      filterKeys.forEach(key => next.delete(key));
      router.replace(buildUrl(pathname, next), { scroll: false });
      return;
    }
    setLocalFilters({});
  }, [pathname, router, searchParams, syncWithUrl]);

  const setFilters = useCallback(
    (nextFilters: HotelFilters) => {
      if (syncWithUrl) {
        const next = new URLSearchParams(searchParams ?? undefined);
        filterKeys.forEach(key => next.delete(key));
        Object.entries(nextFilters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            next.set(key, String(value));
          }
        });
        router.replace(buildUrl(pathname, next), { scroll: false });
        return;
      }
      setLocalFilters(nextFilters);
    },
    [pathname, router, searchParams, syncWithUrl],
  );

  const hasFilters = useMemo(() => Object.keys(filters).length > 0, [filters]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.kind) count++;
    if (filters.minStarRating || filters.maxStarRating) count++;
    if (filters.minPrice || filters.maxPrice) count++;
    if (filters.freeCancellation === 'true') count++;
    if (filters.mealPlans) count += filters.mealPlans.split(',').filter(Boolean).length;
    if (filters.features) count += filters.features.split(',').filter(Boolean).length;
    if (filters.maxDistanceToCenter) count++;
    if (filters.hotelName) count++;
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
