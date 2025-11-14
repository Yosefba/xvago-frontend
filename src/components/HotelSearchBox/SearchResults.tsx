import React from 'react';
import { Box, Typography, IconButton, Divider, Alert } from '@mui/material';
import { History, Search, Clear, ErrorOutline } from '@mui/icons-material';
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
      <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
        <History sx={{ fontSize: 48, mb: 2, opacity: 0.3 }} />
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          No recent searches
        </Typography>
        <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
          Start typing to search for hotels
        </Typography>
      </Box>
    );
  }

  // Minimum character requirement
  if (inputValue.length > 0 && inputValue.length < 2) {
    return (
      <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
        <Search sx={{ fontSize: 48, mb: 2, opacity: 0.3 }} />
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          Type at least 2 characters to search
        </Typography>
      </Box>
    );
  }

  // No results found
  if (displayOptions.length === 0 && !loading && !error) {
    return (
      <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
        <Search sx={{ fontSize: 48, mb: 2, opacity: 0.3 }} />
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          No results found
        </Typography>
        <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
          Try searching with different keywords
        </Typography>
      </Box>
    );
  }

  return (
    <>
      {/* Recent Searches Header */}
      {!inputValue && recentSearches.length > 0 && showSectionHeaders && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 2,
            mt: 1,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <History sx={{ fontSize: 18, color: 'text.secondary' }} />
            <Typography
              variant="overline"
              sx={{
                color: 'text.secondary',
                fontWeight: 700,
                fontSize: '0.75rem',
                letterSpacing: '0.8px',
              }}
            >
              Recent Searches
            </Typography>
          </Box>
          {onClearRecentSearches && (
            <IconButton
              size="small"
              onClick={onClearRecentSearches}
              sx={{
                padding: 0.5,
                '&:hover': {
                  color: 'error.main',
                },
              }}
            >
              <Clear sx={{ fontSize: 16 }} />
            </IconButton>
          )}
        </Box>
      )}

      {/* Hotels Section */}
      {hotels.length > 0 && (
        <Box sx={{ mb: 3 }}>
          {inputValue && showSectionHeaders && (
            <Typography
              variant="overline"
              sx={{
                color: 'text.secondary',
                fontWeight: 700,
                fontSize: '0.75rem',
                letterSpacing: '0.8px',
                pb: 1,
                display: 'block',
              }}
            >
              Hotels ({hotels.length})
            </Typography>
          )}
          {hotels.map(hotel => (
            <SearchResultItem
              key={`hotel-${hotel.id}`}
              option={hotel}
              onClick={() => onOptionClick(hotel)}
              isRecent={!inputValue}
            />
          ))}
        </Box>
      )}

      {/* Divider between sections */}
      {hotels.length > 0 && destinations.length > 0 && <Divider sx={{ my: 2 }} />}

      {/* Destinations Section */}
      {destinations.length > 0 && (
        <Box sx={{ mb: 3 }}>
          {inputValue && showSectionHeaders && (
            <Typography
              variant="overline"
              sx={{
                color: 'text.secondary',
                fontWeight: 700,
                fontSize: '0.75rem',
                letterSpacing: '0.8px',
                pb: 1,
                display: 'block',
              }}
            >
              Destinations ({destinations.length})
            </Typography>
          )}
          {destinations.map(dest => (
            <SearchResultItem
              key={`dest-${dest.id}`}
              option={dest}
              onClick={() => onOptionClick(dest)}
              isRecent={!inputValue}
            />
          ))}
        </Box>
      )}
    </>
  );
};
