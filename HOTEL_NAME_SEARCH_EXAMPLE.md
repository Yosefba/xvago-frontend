# Hotel Name Search - Frontend Integration

## Quick Example

```typescript
// Add to your search filters interface
interface SearchFilters {
  hotelName?: string;
  minPrice?: number;
  maxPrice?: number;
  // ... other filters
}

// Build query parameters
const buildQueryParams = (searchId: string, filters: SearchFilters) => {
  const params = new URLSearchParams({ searchId });

  if (filters.hotelName) params.append('hotelName', filters.hotelName);
  if (filters.minPrice) params.append('minPrice', filters.minPrice.toString());
  if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());

  return params.toString();
};

// Search hotels
const searchHotels = async (searchId: string, filters: SearchFilters) => {
  const queryString = buildQueryParams(searchId, filters);
  const response = await fetch(`/api/search?${queryString}`);
  return response.json();
};

// Usage
const results = await searchHotels('abc123', {
  hotelName: 'Hilton',  // Fuzzy match - handles typos!
  minPrice: 100,
  maxPrice: 500
});
```

## React Component Example

```tsx
const HotelSearch = () => {
  const [hotelName, setHotelName] = useState('');

  return (
    <input
      type="text"
      placeholder="Search hotel name..."
      value={hotelName}
      onChange={(e) => setHotelName(e.target.value)}
      onBlur={() => searchHotels(searchId, { hotelName })}
    />
  );
};
```

## Notes
- Fuzzy matching handles 1-character typos automatically
- Works with partial names and multi-word searches
- Combine with other filters for refined results
