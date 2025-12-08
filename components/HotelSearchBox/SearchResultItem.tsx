'use client';

import React from 'react';
import { History, Hotel, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { SearchOption } from './types';
import { cn } from '@/lib/utils';

interface SearchResultItemProps {
  option: SearchOption;
  onClick?: () => void;
  isRecent?: boolean;
}

export const SearchResultItem: React.FC<SearchResultItemProps> = ({ option, onClick, isRecent = false }) => {
  const isHotel = option.type === 'hotel';

  return (
    <div
      onClick={onClick}
      className={cn(
        'flex items-start gap-3 p-1 rounded-lg cursor-pointer',
        'transition-colors duration-150',
        'hover:bg-accent active:bg-accent/80',
      )}
    >
      {/* Icon Container */}
      <div className={cn('flex items-center justify-center w-12 h-12 rounded-lg flex-shrink-0', 'bg-primary/10 text-primary')}>
        {isHotel ? <Hotel className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{option.name}</p>

        <div className="flex items-center gap-1.5 mt-1">
          {isHotel ? (
            <>
              <MapPin className="w-3.5 h-3.5" />
              <span className="text-xs text-muted-foreground">{option.regionName || 'Hotel'}</span>
            </>
          ) : (
            option.country_name && (
              <Badge variant="secondary" className="h-5 text-xs">
                {option.country_name}
              </Badge>
            )
          )}
        </div>
      </div>
    </div>
  );
};
