import { memo, useState } from 'react';
import { Box, Typography, FormControlLabel, Checkbox, Button, Collapse } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { HotelFilters } from '../../types/searchResultDto';

interface AmenitiesFilterProps {
  filters: HotelFilters;
  availableFeatures: string[];
  onFilterChange: (key: keyof HotelFilters, value: string) => void;
}

export const AmenitiesFilter = memo(function AmenitiesFilter({ filters, availableFeatures, onFilterChange }: AmenitiesFilterProps) {
  const [showAll, setShowAll] = useState(false);
  const selectedFeatures = filters.features ? filters.features.split(',').filter(f => f) : [];

  const displayLimit = 8;
  const displayedFeatures = showAll ? availableFeatures : availableFeatures.slice(0, displayLimit);
  const hasMore = availableFeatures.length > displayLimit;

  const handleFeatureChange = (feature: string, checked: boolean) => {
    let newFeatures: string[];

    if (checked) {
      newFeatures = [...selectedFeatures, feature];
    } else {
      newFeatures = selectedFeatures.filter(f => f !== feature);
    }

    onFilterChange('features', newFeatures.join(','));
  };

  const formatFeatureName = (feature: string) => {
    return feature.charAt(0).toUpperCase() + feature.slice(1).replace(/_/g, ' ');
  };

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
        Amenities
      </Typography>

      {displayedFeatures.map(feature => (
        <FormControlLabel
          key={feature}
          control={
            <Checkbox
              checked={selectedFeatures.includes(feature)}
              onChange={e => handleFeatureChange(feature, e.target.checked)}
              size="small"
            />
          }
          label={<Typography variant="body2">{formatFeatureName(feature)}</Typography>}
          sx={{ display: 'flex', mb: 0.5 }}
        />
      ))}

      {hasMore && (
        <Button
          size="small"
          onClick={() => setShowAll(!showAll)}
          endIcon={showAll ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          sx={{ mt: 1 }}
        >
          {showAll ? 'Show Less' : `Show All (${availableFeatures.length})`}
        </Button>
      )}
    </Box>
  );
});
