'use client';

import { memo } from 'react';
import { useTranslations } from 'next-intl';
import { Checkbox } from '@/components/ui/checkbox';
import { HotelFilters } from '@/types/searchResultDto';

interface FreeCancellationFilterProps {
  filters: HotelFilters;
  onFilterChange: (key: keyof HotelFilters, value: string) => void;
}

export const FreeCancellationFilter = memo(function FreeCancellationFilter({ filters, onFilterChange }: FreeCancellationFilterProps) {
  const t = useTranslations('filters');
  const isChecked = filters.freeCancellation === 'true';

  const handleChange = (checked: boolean) => {
    onFilterChange('freeCancellation', checked ? 'true' : '');
  };

  return (
    <div className="mb-4 flex items-center space-x-2">
      <Checkbox id="free-cancellation" checked={isChecked} onCheckedChange={handleChange} />
      <label
        htmlFor="free-cancellation"
        className="text-foreground cursor-pointer text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
      >
        {t('freeCancellation')}
      </label>
    </div>
  );
});
