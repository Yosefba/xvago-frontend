import { memo } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { HotelFilters } from '@/types/searchResultDto';

interface FreeCancellationFilterProps {
  filters: HotelFilters;
  onFilterChange: (key: keyof HotelFilters, value: string) => void;
}

export const FreeCancellationFilter = memo(function FreeCancellationFilter({ filters, onFilterChange }: FreeCancellationFilterProps) {
  const isChecked = filters.freeCancellation === 'true';

  const handleChange = (checked: boolean) => {
    onFilterChange('freeCancellation', checked ? 'true' : '');
  };

  return (
    <div className="flex items-center space-x-2 mb-4">
      <Checkbox id="free-cancellation" checked={isChecked} onCheckedChange={handleChange} />
      <label
        htmlFor="free-cancellation"
        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer text-foreground"
      >
        Free Cancellation
      </label>
    </div>
  );
});
