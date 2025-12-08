# SearchContext Usage Guide

## Overview

The `SearchContext` provides global state management for search parameters (dates and occupancy) across the application. This allows DatePicker and OccupancyPicker components to work from anywhere in the app while maintaining state consistency.

## Current Implementation

### Components Using SearchContext

1. **DatePicker** (`src/components/HotelPage/DatePicker.tsx`)
   - Reads and updates global date range
   - Can be placed anywhere in the app

2. **OccupancyPicker** (`src/components/HotelPage/OccupancyPicker.tsx`)
   - Reads and updates global occupancy configuration
   - Can be placed anywhere in the app

3. **HotelPage** (`src/components/HotelPage/HotelPage.tsx`)
   - Consumes search parameters from context
   - No longer requires props for checkIn, checkOut, or guests

### How It Works

1. **Initial Search**: When a user clicks a search button from chat, the dialog opens with metadata containing:
   - `check_in`: Date string
   - `check_out`: Date string
   - `guests`: Room occupancy configuration

2. **Base Search Parameters**: DialogButton stores these as "base" parameters and syncs them to SearchContext

3. **Navigation Reset**: When navigating between hotels or back to the list, search params reset to the base values
   - This prevents manual changes on one hotel from affecting another hotel
   - User browsing is isolated per hotel

## Future: Adding Pickers to Hotel List

When you want to add DatePicker and OccupancyPicker to the hotel list view, follow these steps:

### Step 1: Add the Components to HotelList

```tsx
// In src/components/DialogButton/HotelList.tsx
import DatePicker from '../HotelPage/DatePicker';
import { OccupancyPicker } from '../HotelPage/OccupancyPicker';

export const HotelList: React.FC<HotelListProps> = (props) => {
  return (
    <Box>
      {/* Add search controls at the top */}
      <Box sx={{ p: 2, display: 'flex', gap: 2 }}>
        <DatePicker />
        <OccupancyPicker />
      </Box>

      {/* Rest of hotel list */}
      {/* ... */}
    </Box>
  );
};
```

### Step 2: Update DialogButton to Support List-Level Changes

The `DialogButton` component already has an `updateBaseSearchParams` function prepared for this use case. You'll need to:

1. Pass it to HotelList as a prop:

```tsx
// In DialogButton.tsx
<HotelList
  // ... other props
  onSearchParamsChange={updateBaseSearchParams} // Add this
/>
```

2. Update HotelList props interface:

```tsx
interface HotelListProps {
  // ... existing props
  onSearchParamsChange?: (params: {
    dateRange?: { checkIn: Date | null; checkOut: Date | null };
    occupancy?: RoomOccupancyConfig;
  }) => void;
}
```

3. Listen to SearchContext changes in HotelList and call the callback:

```tsx
import { useSearch } from '../../context/SearchContext';

export const HotelList: React.FC<HotelListProps> = ({
  onSearchParamsChange,
  // ... other props
}) => {
  const { dateRange, occupancy } = useSearch();

  // When search params change via pickers, update base params
  React.useEffect(() => {
    onSearchParamsChange?.({
      dateRange,
      occupancy
    });
  }, [dateRange, occupancy, onSearchParamsChange]);

  // ... rest of component
};
```

### Step 3: Add Search Button (Optional)

You may want to add a "Search" button to trigger a new hotel search with the updated parameters:

```tsx
<Button
  variant="contained"
  onClick={() => {
    // Trigger new search with current search params
    // This would call your hotel search API
  }}
>
  Search
</Button>
```

## Benefits of This Approach

1. **Consistent UX**: Search parameters stay in sync across all components
2. **Flexible Placement**: Pickers can be used anywhere in the app
3. **Isolation**: Changes on individual hotel pages don't persist when browsing
4. **Future-Ready**: Easy to add pickers to hotel list with prepared infrastructure
5. **Type-Safe**: Full TypeScript support throughout

## API Reference

### useSearch Hook

```tsx
const {
  dateRange,           // Current date range
  setDateRange,        // Update date range
  occupancy,           // Current occupancy config
  setOccupancy,        // Update occupancy
  getCheckInString,    // Get check-in as YYYY-MM-DD string
  getCheckOutString,   // Get check-out as YYYY-MM-DD string
  resetSearch,         // Reset to defaults
  updateSearchParams,  // Batch update both params
} = useSearch();
```

### updateSearchParams

Convenience method to update both date and occupancy in one call:

```tsx
updateSearchParams({
  dateRange: { checkIn: new Date(), checkOut: new Date() },
  occupancy: [{ adults: 2, children: [] }],
});
```
