import { memo } from 'react';
import { Box, Typography, FormControlLabel, Checkbox } from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import { HotelFilters } from '../../types/searchResultDto';

interface StarRatingFilterProps {
  filters: HotelFilters;
  availableRatings: number[];
  onFilterChange: (key: keyof HotelFilters, value: string) => void;
}

export const StarRatingFilter = memo(function StarRatingFilter({
  filters,
  availableRatings,
  onFilterChange,
}: StarRatingFilterProps) {
  const isRatingSelected = (rating: number) => {
    const minRating = filters.minStarRating ? parseInt(filters.minStarRating) : null;
    const maxRating = filters.maxStarRating ? parseInt(filters.maxStarRating) : null;

    return minRating === rating && maxRating === rating;
  };

  const handleRatingChange = (rating: number, checked: boolean) => {
    if (checked) {
      onFilterChange('minStarRating', rating.toString());
      onFilterChange('maxStarRating', rating.toString());
    } else {
      onFilterChange('minStarRating', '');
      onFilterChange('maxStarRating', '');
    }
  };

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
        Star Rating
      </Typography>

      {availableRatings.sort((a, b) => b - a).map((rating) => (
        <FormControlLabel
          key={rating}
          control={
            <Checkbox
              checked={isRatingSelected(rating)}
              onChange={(e) => handleRatingChange(rating, e.target.checked)}
              size="small"
            />
          }
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {Array.from({ length: rating }).map((_, i) => (
                <StarIcon key={i} sx={{ fontSize: 16, color: '#FFC107' }} />
              ))}
              <Typography variant="body2" sx={{ ml: 0.5 }}>
                {rating} Star{rating > 1 ? 's' : ''}
              </Typography>
            </Box>
          }
          sx={{ display: 'flex', mb: 0.5 }}
        />
      ))}
    </Box>
  );
});
