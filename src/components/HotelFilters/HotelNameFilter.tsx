import { memo, useState, useEffect } from 'react';
import { Box, Typography, TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { HotelFilters } from '../../types/searchResultDto';

interface HotelNameFilterProps {
  filters: HotelFilters;
  onFilterChange: (key: keyof HotelFilters, value: string) => void;
}

export const HotelNameFilter = memo(function HotelNameFilter({
  filters,
  onFilterChange,
}: HotelNameFilterProps) {
  const [localValue, setLocalValue] = useState(filters.hotelName || '');

  // Sync local state with filter changes from outside
  useEffect(() => {
    setLocalValue(filters.hotelName || '');
  }, [filters.hotelName]);

  // Debounce filter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== filters.hotelName) {
        onFilterChange('hotelName', localValue);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [localValue, filters.hotelName, onFilterChange]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setLocalValue(event.target.value);
  };

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
        Hotel Name
      </Typography>

      <TextField
        fullWidth
        size="small"
        placeholder="Search hotel name..."
        value={localValue}
        onChange={handleChange}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
          },
        }}
      />
    </Box>
  );
});
