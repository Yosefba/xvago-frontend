import { memo } from 'react';
import { Box, Typography, FormControlLabel, Checkbox } from '@mui/material';
import { HotelFilters } from '../../types/searchResultDto';

interface MealPlanFilterProps {
  filters: HotelFilters;
  availableMealPlans: string[];
  onFilterChange: (key: keyof HotelFilters, value: string) => void;
}

export const MealPlanFilter = memo(function MealPlanFilter({
  filters,
  availableMealPlans,
  onFilterChange,
}: MealPlanFilterProps) {
  const selectedMeals = filters.mealPlans ? filters.mealPlans.split(',').filter(m => m) : [];

  const handleMealChange = (meal: string, checked: boolean) => {
    let newMeals: string[];

    if (checked) {
      newMeals = [...selectedMeals, meal];
    } else {
      newMeals = selectedMeals.filter(m => m !== meal);
    }

    onFilterChange('mealPlans', newMeals.join(','));
  };

  const formatMealName = (meal: string) => {
    return meal.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
        Meal Plan
      </Typography>

      {availableMealPlans.map((meal) => (
        <FormControlLabel
          key={meal}
          control={
            <Checkbox
              checked={selectedMeals.includes(meal)}
              onChange={(e) => handleMealChange(meal, e.target.checked)}
              size="small"
            />
          }
          label={<Typography variant="body2">{formatMealName(meal)}</Typography>}
          sx={{ display: 'flex', mb: 0.5 }}
        />
      ))}
    </Box>
  );
});
