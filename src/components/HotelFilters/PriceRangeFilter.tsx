import { memo, useState, useEffect } from 'react';
import { Box, Typography, Slider, TextField, InputAdornment } from '@mui/material';
import { HotelFilters } from '../../types/searchResultDto';

interface PriceRangeFilterProps {
  filters: HotelFilters;
  minPrice: number;
  maxPrice: number;
  onFilterChange: (key: keyof HotelFilters, value: string) => void;
}

export const PriceRangeFilter = memo(function PriceRangeFilter({
  filters,
  minPrice,
  maxPrice,
  onFilterChange,
}: PriceRangeFilterProps) {
  // Local state for smooth slider movement
  const [localRange, setLocalRange] = useState<number[]>([
    Number(filters.minPrice) || minPrice,
    Number(filters.maxPrice) || maxPrice,
  ]);

  // Sync local state with filter changes from outside
  useEffect(() => {
    setLocalRange([
      Number(filters.minPrice) || minPrice,
      Number(filters.maxPrice) || maxPrice,
    ]);
  }, [filters.minPrice, filters.maxPrice, minPrice, maxPrice]);

  const handleSliderChange = (_event: Event, newValue: number | number[]) => {
    const range = newValue as number[];
    setLocalRange(range);
    // Update filters immediately for smooth UI
    onFilterChange('minPrice', range[0].toString());
    onFilterChange('maxPrice', range[1].toString());
  };

  const handleMinInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    const numValue = Number(value);
    if (!isNaN(numValue) && numValue >= minPrice) {
      setLocalRange([numValue, localRange[1]]);
      onFilterChange('minPrice', value);
    }
  };

  const handleMaxInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    const numValue = Number(value);
    if (!isNaN(numValue) && numValue <= maxPrice) {
      setLocalRange([localRange[0], numValue]);
      onFilterChange('maxPrice', value);
    }
  };

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
        Price Range
      </Typography>

      <Box sx={{ px: 1, mb: 2 }}>
        <Slider
          value={localRange}
          onChange={handleSliderChange}
          valueLabelDisplay="auto"
          min={minPrice}
          max={maxPrice}
          valueLabelFormat={(value) => `$${value}`}
          sx={{
            '& .MuiSlider-thumb': {
              transition: 'none', // Smooth slider movement
            },
          }}
        />
      </Box>

      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
        <TextField
          size="small"
          type="number"
          value={localRange[0]}
          onChange={handleMinInputChange}
          InputProps={{
            startAdornment: <InputAdornment position="start">$</InputAdornment>,
          }}
          inputProps={{
            min: minPrice,
            max: localRange[1],
          }}
          sx={{ flex: 1 }}
        />
        <Typography variant="body2" color="text.secondary">
          to
        </Typography>
        <TextField
          size="small"
          type="number"
          value={localRange[1]}
          onChange={handleMaxInputChange}
          InputProps={{
            startAdornment: <InputAdornment position="start">$</InputAdornment>,
          }}
          inputProps={{
            min: localRange[0],
            max: maxPrice,
          }}
          sx={{ flex: 1 }}
        />
      </Box>

      <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
        ${minPrice} - ${maxPrice}
      </Typography>
    </Box>
  );
});
