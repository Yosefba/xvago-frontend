# Frontend Integration Guide

Complete guide for integrating hotel filtering into your frontend application.

## Overview

This guide covers:
- TypeScript types for type-safe integration
- React hooks for filter management
- UI component examples
- Best practices for UX

## TypeScript Types

### API Types

```typescript
// types/hotel.ts

export interface HotelFilters {
  kind?: string;
  minStarRating?: string;
  maxStarRating?: string;
  minPrice?: string;
  maxPrice?: string;
  freeCancellation?: string;
  mealPlans?: string;
  features?: string;
  maxDistanceToCenter?: string;
}

export interface Hotel {
  id: string;
  hid: number;
  name: string;
  kind: string;
  starRating: number;
  showPrice: string;
  showCurrency: string;
  images: string[];
  address: string;
  meal: string;
  freeCancellation: boolean;
  features: string[];
  showRoomName: string;
  showBeddingType: string;
  isPackage: boolean;
}

export interface SearchResults {
  hotels: Hotel[];
  total: number;
  pagination: {
    page: number;
    pageSize: number;
    totalPages: number;
  };
  searchId: string;
  appliedFilters?: {
    kind?: string[];
    starRating?: { min: number; max: number };
    priceRange?: { min: number; max: number };
    freeCancellation?: boolean;
    mealPlans?: string[];
    features?: string[];
    hasFilters: boolean;
    activeFilterCount: number;
  };
  warning?: string;
}

export interface AvailableFilters {
  kinds: string[];
  starRatings: number[];
  priceRange: {
    min: number;
    max: number;
  };
  mealPlans: string[];
  features: string[];
}
```

## React Hooks

### useHotelSearch Hook

```typescript
// hooks/useHotelSearch.ts

import { useState, useCallback } from 'react';
import { HotelFilters, SearchResults, AvailableFilters } from '../types/hotel';

export function useHotelSearch() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SearchResults | null>(null);
  const [availableFilters, setAvailableFilters] = useState<AvailableFilters | null>(null);

  const searchHotels = useCallback(async (
    destination: string,
    checkIn: string,
    checkOut: string
  ) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/hotels/chat-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destination, check_in: checkIn, check_out: checkOut })
      });

      if (!response.ok) throw new Error('Search failed');

      const data = await response.json();
      return data.searchId;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getResults = useCallback(async (
    searchId: string,
    filters?: HotelFilters,
    page: number = 1,
    pageSize: number = 20
  ) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/hotels/chat-search/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          searchId,
          page: page.toString(),
          pageSize: pageSize.toString(),
          filters
        })
      });

      if (!response.ok) throw new Error('Failed to get results');

      const data = await response.json();
      setResults(data);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get results');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getAvailableFilters = useCallback(async (searchId: string) => {
    try {
      const response = await fetch('/api/hotels/chat-search/filters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ searchId })
      });

      if (!response.ok) throw new Error('Failed to get filters');

      const data = await response.json();
      setAvailableFilters(data);
      return data;
    } catch (err) {
      console.error('Failed to get available filters:', err);
      return null;
    }
  }, []);

  return {
    loading,
    error,
    results,
    availableFilters,
    searchHotels,
    getResults,
    getAvailableFilters
  };
}
```

### useFilters Hook

```typescript
// hooks/useFilters.ts

import { useState, useCallback } from 'react';
import { HotelFilters } from '../types/hotel';

export function useFilters(initialFilters: HotelFilters = {}) {
  const [filters, setFilters] = useState<HotelFilters>(initialFilters);

  const updateFilter = useCallback(<K extends keyof HotelFilters>(
    key: K,
    value: HotelFilters[K]
  ) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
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

  const hasFilters = Object.keys(filters).length > 0;

  return {
    filters,
    updateFilter,
    removeFilter,
    clearFilters,
    hasFilters
  };
}
```

## React Components

### Filter Sidebar Component

```tsx
// components/FilterSidebar.tsx

import React from 'react';
import { HotelFilters, AvailableFilters } from '../types/hotel';

interface FilterSidebarProps {
  filters: HotelFilters;
  availableFilters: AvailableFilters;
  onFilterChange: <K extends keyof HotelFilters>(key: K, value: HotelFilters[K]) => void;
  onClearFilters: () => void;
}

export function FilterSidebar({
  filters,
  availableFilters,
  onFilterChange,
  onClearFilters
}: FilterSidebarProps) {
  return (
    <div className="filter-sidebar">
      <div className="filter-header">
        <h3>Filters</h3>
        {Object.keys(filters).length > 0 && (
          <button onClick={onClearFilters}>Clear All</button>
        )}
      </div>

      {/* Hotel Type Filter */}
      <div className="filter-section">
        <h4>Property Type</h4>
        {availableFilters.kinds.map(kind => (
          <label key={kind}>
            <input
              type="checkbox"
              checked={filters.kind?.includes(kind) ?? false}
              onChange={(e) => {
                const currentKinds = filters.kind?.split(',') ?? [];
                const newKinds = e.target.checked
                  ? [...currentKinds, kind]
                  : currentKinds.filter(k => k !== kind);
                onFilterChange('kind', newKinds.join(','));
              }}
            />
            {kind.charAt(0).toUpperCase() + kind.slice(1)}
          </label>
        ))}
      </div>

      {/* Star Rating Filter */}
      <div className="filter-section">
        <h4>Star Rating</h4>
        {availableFilters.starRatings.map(rating => (
          <label key={rating}>
            <input
              type="checkbox"
              checked={
                (filters.minStarRating && parseInt(filters.minStarRating) <= rating &&
                 (!filters.maxStarRating || parseInt(filters.maxStarRating) >= rating)) ?? false
              }
              onChange={(e) => {
                if (e.target.checked) {
                  onFilterChange('minStarRating', rating.toString());
                  onFilterChange('maxStarRating', rating.toString());
                } else {
                  onFilterChange('minStarRating', '');
                  onFilterChange('maxStarRating', '');
                }
              }}
            />
            {'★'.repeat(rating)} {rating} Star{rating > 1 ? 's' : ''}
          </label>
        ))}
      </div>

      {/* Price Range Filter */}
      <div className="filter-section">
        <h4>Price Range</h4>
        <div className="price-range">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice ?? ''}
            onChange={(e) => onFilterChange('minPrice', e.target.value)}
            min={availableFilters.priceRange.min}
            max={availableFilters.priceRange.max}
          />
          <span>to</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice ?? ''}
            onChange={(e) => onFilterChange('maxPrice', e.target.value)}
            min={availableFilters.priceRange.min}
            max={availableFilters.priceRange.max}
          />
        </div>
        <div className="price-info">
          ${availableFilters.priceRange.min} - ${availableFilters.priceRange.max}
        </div>
      </div>

      {/* Free Cancellation */}
      <div className="filter-section">
        <label>
          <input
            type="checkbox"
            checked={filters.freeCancellation === 'true'}
            onChange={(e) => onFilterChange('freeCancellation', e.target.checked ? 'true' : '')}
          />
          Free Cancellation
        </label>
      </div>

      {/* Meal Plans */}
      <div className="filter-section">
        <h4>Meal Plan</h4>
        {availableFilters.mealPlans.map(meal => (
          <label key={meal}>
            <input
              type="checkbox"
              checked={filters.mealPlans?.includes(meal) ?? false}
              onChange={(e) => {
                const currentMeals = filters.mealPlans?.split(',') ?? [];
                const newMeals = e.target.checked
                  ? [...currentMeals, meal]
                  : currentMeals.filter(m => m !== meal);
                onFilterChange('mealPlans', newMeals.join(','));
              }}
            />
            {meal.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
          </label>
        ))}
      </div>

      {/* Features */}
      <div className="filter-section">
        <h4>Amenities</h4>
        {availableFilters.features.slice(0, 10).map(feature => (
          <label key={feature}>
            <input
              type="checkbox"
              checked={filters.features?.includes(feature) ?? false}
              onChange={(e) => {
                const currentFeatures = filters.features?.split(',') ?? [];
                const newFeatures = e.target.checked
                  ? [...currentFeatures, feature]
                  : currentFeatures.filter(f => f !== feature);
                onFilterChange('features', newFeatures.join(','));
              }}
            />
            {feature.charAt(0).toUpperCase() + feature.slice(1)}
          </label>
        ))}
      </div>
    </div>
  );
}
```

### Complete Search Page Example

```tsx
// pages/HotelSearchPage.tsx

import React, { useEffect, useState } from 'react';
import { useHotelSearch } from '../hooks/useHotelSearch';
import { useFilters } from '../hooks/useFilters';
import { FilterSidebar } from '../components/FilterSidebar';
import { HotelList } from '../components/HotelList';
import { Pagination } from '../components/Pagination';

export function HotelSearchPage() {
  const [searchId, setSearchId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const {
    loading,
    error,
    results,
    availableFilters,
    searchHotels,
    getResults,
    getAvailableFilters
  } = useHotelSearch();

  const {
    filters,
    updateFilter,
    clearFilters,
    hasFilters
  } = useFilters();

  // Initial search
  useEffect(() => {
    async function performSearch() {
      const id = await searchHotels('London', '2025-12-01', '2025-12-05');
      if (id) {
        setSearchId(id);
        // Wait for search to complete, then get results
        setTimeout(async () => {
          await getResults(id);
          await getAvailableFilters(id);
        }, 2000);
      }
    }
    performSearch();
  }, []);

  // Apply filters whenever they change
  useEffect(() => {
    if (!searchId) return;

    const timeoutId = setTimeout(async () => {
      setCurrentPage(1); // Reset to first page
      await getResults(searchId, filters, 1);
    }, 300); // Debounce 300ms

    return () => clearTimeout(timeoutId);
  }, [filters, searchId]);

  // Handle page change
  const handlePageChange = async (page: number) => {
    if (!searchId) return;
    setCurrentPage(page);
    await getResults(searchId, filters, page);
  };

  if (loading && !results) {
    return <div className="loading">Searching hotels...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>Hotels in London</h1>
        {results && (
          <div className="results-summary">
            {results.total} hotels found
            {hasFilters && ` (filtered from ${results.total})`}
          </div>
        )}
      </div>

      <div className="search-content">
        {availableFilters && (
          <FilterSidebar
            filters={filters}
            availableFilters={availableFilters}
            onFilterChange={updateFilter}
            onClearFilters={clearFilters}
          />
        )}

        <div className="results-section">
          {results?.warning && (
            <div className="warning">{results.warning}</div>
          )}

          {results && <HotelList hotels={results.hotels} />}

          {results && results.pagination.totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={results.pagination.totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </div>
    </div>
  );
}
```

## Best Practices

### 1. Debounce Filter Changes

```typescript
// Debounce filter updates to avoid too many API calls
useEffect(() => {
  const timeoutId = setTimeout(() => {
    applyFilters(filters);
  }, 300); // Wait 300ms after user stops typing

  return () => clearTimeout(timeoutId);
}, [filters]);
```

### 2. Show Loading States

```tsx
{loading && (
  <div className="filter-loading">
    Applying filters...
  </div>
)}
```

### 3. Display Active Filter Count

```tsx
<button className="filter-button">
  Filters
  {activeFilterCount > 0 && (
    <span className="badge">{activeFilterCount}</span>
  )}
</button>
```

### 4. Handle No Results

```tsx
{results?.total === 0 && (
  <div className="no-results">
    <p>No hotels match your filters</p>
    <button onClick={clearFilters}>Clear Filters</button>
  </div>
)}
```

### 5. Persist Filters in URL

```typescript
// Update URL when filters change
useEffect(() => {
  const params = new URLSearchParams(filters);
  window.history.pushState({}, '', `?${params.toString()}`);
}, [filters]);

// Load filters from URL on mount
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const urlFilters: HotelFilters = {};

  params.forEach((value, key) => {
    urlFilters[key as keyof HotelFilters] = value;
  });

  if (Object.keys(urlFilters).length > 0) {
    setFilters(urlFilters);
  }
}, []);
```

### 6. Mobile-Responsive Filters

```tsx
// Show filters in modal on mobile
const [showFilters, setShowFilters] = useState(false);

return (
  <>
    <button
      className="mobile-filter-button"
      onClick={() => setShowFilters(true)}
    >
      Filters ({activeFilterCount})
    </button>

    {showFilters && (
      <Modal onClose={() => setShowFilters(false)}>
        <FilterSidebar {...filterProps} />
      </Modal>
    )}
  </>
);
```

## Performance Optimization

### 1. Memoize Filter Components

```typescript
const MemoizedFilterSidebar = React.memo(FilterSidebar);
```

### 2. Virtual Scrolling for Large Lists

```typescript
import { FixedSizeList } from 'react-window';

function HotelList({ hotels }) {
  return (
    <FixedSizeList
      height={800}
      itemCount={hotels.length}
      itemSize={200}
      width="100%"
    >
      {({ index, style }) => (
        <div style={style}>
          <HotelCard hotel={hotels[index]} />
        </div>
      )}
    </FixedSizeList>
  );
}
```

### 3. Prefetch Next Page

```typescript
useEffect(() => {
  if (!searchId || !results) return;

  // Prefetch next page when user reaches 80% of current page
  const prefetchNextPage = async () => {
    if (currentPage < results.pagination.totalPages) {
      await getResults(searchId, filters, currentPage + 1);
    }
  };

  // Trigger on scroll
  window.addEventListener('scroll', handleScroll);
  return () => window.removeEventListener('scroll', handleScroll);
}, [currentPage, results]);
```

## Testing

### Unit Test Example

```typescript
// __tests__/useFilters.test.ts

import { renderHook, act } from '@testing-library/react-hooks';
import { useFilters } from '../hooks/useFilters';

describe('useFilters', () => {
  it('should update filter', () => {
    const { result } = renderHook(() => useFilters());

    act(() => {
      result.current.updateFilter('kind', 'hotel');
    });

    expect(result.current.filters.kind).toBe('hotel');
  });

  it('should clear all filters', () => {
    const { result } = renderHook(() => useFilters({ kind: 'hotel' }));

    act(() => {
      result.current.clearFilters();
    });

    expect(result.current.filters).toEqual({});
  });
});
```

## Styling Tips

### CSS Example

```css
.filter-sidebar {
  width: 280px;
  padding: 20px;
  border-right: 1px solid #e0e0e0;
  max-height: 100vh;
  overflow-y: auto;
}

.filter-section {
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.filter-section:last-child {
  border-bottom: none;
}

.filter-section h4 {
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

.filter-section label {
  display: flex;
  align-items: center;
  padding: 8px 0;
  cursor: pointer;
}

.filter-section input[type="checkbox"] {
  margin-right: 8px;
}

.price-range {
  display: flex;
  align-items: center;
  gap: 8px;
}

.price-range input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

@media (max-width: 768px) {
  .filter-sidebar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    z-index: 1000;
    background: white;
  }
}
```

## Next Steps

- Implement sorting (price, rating, distance)
- Add filter analytics to track popular filters
- Create saved filter presets
- Implement A/B testing for filter UI variations
