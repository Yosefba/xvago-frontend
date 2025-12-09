import { memo, useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { HotelFilters } from '@/types/searchResultDto';

interface HotelNameFilterProps {
  filters: HotelFilters;
  onFilterChange: (key: keyof HotelFilters, value: string) => void;
}

export const HotelNameFilter = memo(function HotelNameFilter({ filters, onFilterChange }: HotelNameFilterProps) {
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
    <div>
      <h3 className="text-sm font-semibold mb-2 text-foreground">Hotel Name</h3>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-foreground/60" />
        <Input type="text" placeholder="Search hotel name..." value={localValue} onChange={handleChange} className="pl-10" />
      </div>
    </div>
  );
});
