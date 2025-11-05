import { memo } from 'react';
import { Box, Typography, FormControlLabel, Checkbox } from '@mui/material';
import { HotelFilters } from '../../types/searchResultDto';

interface PropertyTypeFilterProps {
  filters: HotelFilters;
  availableKinds: string[];
  onFilterChange: (key: keyof HotelFilters, value: string) => void;
}

export const PropertyTypeFilter = memo(function PropertyTypeFilter({
  filters,
  availableKinds,
  onFilterChange,
}: PropertyTypeFilterProps) {
  const selectedKinds = filters.kind ? filters.kind.split(',').filter(k => k) : [];

  const handleKindChange = (kind: string, checked: boolean) => {
    let newKinds: string[];

    if (checked) {
      newKinds = [...selectedKinds, kind];
    } else {
      newKinds = selectedKinds.filter(k => k !== kind);
    }

    onFilterChange('kind', newKinds.join(','));
  };

  const formatKindName = (kind: string) => {
    return kind.charAt(0).toUpperCase() + kind.slice(1).replace(/_/g, ' ');
  };

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
        Property Type
      </Typography>

      {availableKinds.map((kind) => (
        <FormControlLabel
          key={kind}
          control={
            <Checkbox
              checked={selectedKinds.includes(kind)}
              onChange={(e) => handleKindChange(kind, e.target.checked)}
              size="small"
            />
          }
          label={<Typography variant="body2">{formatKindName(kind)}</Typography>}
          sx={{ display: 'flex', mb: 0.5 }}
        />
      ))}
    </Box>
  );
});
