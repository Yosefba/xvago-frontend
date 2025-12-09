'use client';

import React from 'react';
import { History, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SearchOption } from './types';
import { SearchResultItem } from './SearchResultItem';

interface SearchResultsProps {
  inputValue: string;
  options: SearchOption[];
  recentSearches: SearchOption[];
  loading?: boolean;
  error?: string | null;
  onOptionClick: (option: SearchOption) => void;
  onClearRecentSearches?: () => void;
  showSectionHeaders?: boolean;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  inputValue,
  options,
  recentSearches,
  loading = false,
  error = null,
  onOptionClick,
  onClearRecentSearches,
  showSectionHeaders = true,
}) => {
  const displayOptions = inputValue ? options : recentSearches;
  const destinations = displayOptions.filter(opt => opt.type === 'destination');
  const hotels = displayOptions.filter(opt => opt.type === 'hotel');

  // Empty state - no input and no recent searches
  if (!inputValue && recentSearches.length === 0) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        <History className="mx-auto text-5xl mb-2 opacity-30" size={48} />
        <p className="text-sm font-medium">No recent searches</p>
        <p className="text-xs mt-1">Start typing to search for hotels</p>
      </div>
    );
  }

  // Minimum character requirement
  if (inputValue.length > 0 && inputValue.length < 2) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        <Search className="mx-auto text-5xl mb-2 opacity-30" size={48} />
        <p className="text-sm font-medium">Type at least 2 characters to search</p>
      </div>
    );
  }

  // No results found
  if (displayOptions.length === 0 && !loading && !error) {
    return (
      <div className="text-center py-6 text-muted-foreground">
        <Search className="mx-auto text-5xl mb-2 opacity-30" size={48} />
        <p className="text-sm font-medium">No results found</p>
        <p className="text-xs mt-1">Try searching with different keywords</p>
      </div>
    );
  }

  return (
    <>
      {/* Recent Searches Header */}
      {!inputValue && recentSearches.length > 0 && showSectionHeaders && (
        <div className="flex items-center justify-between mb-2 mt-1">
          <div className="flex items-center gap-1.5">
            <History className="text-muted-foreground" size={18} />
            <span className="text-muted-foreground font-bold text-xs uppercase tracking-wider">Recent Searches</span>
          </div>
          {onClearRecentSearches && (
            <Button variant="ghost" size="icon" className="h-6 w-6 hover:text-destructive" onClick={onClearRecentSearches}>
              <X size={16} />
            </Button>
          )}
        </div>
      )}

      {/* Hotels Section */}
      {hotels.length > 0 && (
        <div className="mb-3">
          {inputValue && showSectionHeaders && (
            <span className="text-muted-foreground font-bold text-xs uppercase tracking-wider pb-2 block">Hotels</span>
          )}
          {hotels.map(hotel => (
            <SearchResultItem key={`hotel-${hotel.id}`} option={hotel} onClick={() => onOptionClick(hotel)} isRecent={!inputValue} />
          ))}
        </div>
      )}

      {/* Divider between sections */}
      {hotels.length > 0 && destinations.length > 0 && <Separator className="my-2" />}

      {/* Destinations Section */}
      {destinations.length > 0 && (
        <div>
          {inputValue && showSectionHeaders && (
            <span className="text-muted-foreground font-bold text-xs uppercase tracking-wider pb-2 block">Destinations</span>
          )}
          {destinations.map(dest => (
            <SearchResultItem key={`dest-${dest.id}`} option={dest} onClick={() => onOptionClick(dest)} isRecent={!inputValue} />
          ))}
        </div>
      )}
    </>
  );
};
