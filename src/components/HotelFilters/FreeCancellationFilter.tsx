import { memo } from 'react';
import { FormControlLabel, Checkbox, Typography } from '@mui/material';
import { HotelFilters } from '../../types/searchResultDto';

interface FreeCancellationFilterProps {
  filters: HotelFilters;
  onFilterChange: (key: keyof HotelFilters, value: string) => void;
}

export const FreeCancellationFilter = memo(function FreeCancellationFilter({
  filters,
  onFilterChange,
}: FreeCancellationFilterProps) {
  const isChecked = filters.freeCancellation === 'true';

  const handleChange = (checked: boolean) => {
    onFilterChange('freeCancellation', checked ? 'true' : '');
  };

  return (
    <FormControlLabel
      control={
        <Checkbox
          checked={isChecked}
          onChange={(e) => handleChange(e.target.checked)}
          size="small"
        />
      }
      label={<Typography variant="body2">Free Cancellation</Typography>}
      sx={{ mb: 1 }}
    />
  );
});
