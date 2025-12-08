import { memo } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Star } from 'lucide-react';
import { HotelFilters } from '@/types/searchResultDto';
import { CheckedState } from '@radix-ui/react-checkbox';

interface StarRatingFilterProps {
  filters: HotelFilters;
  availableRatings: number[];
  onFilterChange: (key: keyof HotelFilters, value: string) => void;
}

export const StarRatingFilter = memo(function StarRatingFilter({ filters, availableRatings, onFilterChange }: StarRatingFilterProps) {
  const isRatingSelected = (rating: number) => {
    const minRating = filters.minStarRating ? parseInt(filters.minStarRating) : null;
    const maxRating = filters.maxStarRating ? parseInt(filters.maxStarRating) : null;

    return minRating === rating && maxRating === rating;
  };

  const handleRatingChange = (rating: number, checked: CheckedState) => {
    if (checked) {
      onFilterChange('minStarRating', rating.toString());
      onFilterChange('maxStarRating', rating.toString());
    } else {
      onFilterChange('minStarRating', '');
      onFilterChange('maxStarRating', '');
    }
  };

  return (
    <div>
      <h3 className="text-sm font-semibold mb-3 text-foreground">Star Rating</h3>

      <div className="space-y-2">
        {availableRatings
          .sort((a, b) => b - a)
          .map(rating => (
            <div key={rating} className="flex items-center">
              <Checkbox
                id={`rating-${rating}`}
                checked={isRatingSelected(rating)}
                onCheckedChange={checked => handleRatingChange(rating, checked)}
                className="h-4 w-4"
              />
              <label htmlFor={`rating-${rating}`} className="ml-2 flex items-center cursor-pointer text-sm text-foreground">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400" />
                  ))}
                </div>
              </label>
            </div>
          ))}
      </div>
    </div>
  );
});
