// src/components/Bookings/BookingsSearch.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { TextField, InputAdornment, IconButton, Box } from '@mui/material';
import { Search, Clear } from '@mui/icons-material';

interface BookingsSearchProps {
  onSearch: (query: string) => void;
}

function useDebounce(value: string, delay: number): string {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

export function BookingsSearch({ onSearch }: BookingsSearchProps) {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 500);

  // Memoize onSearch to prevent infinite re-renders
  const memoizedOnSearch = useCallback(onSearch, []);

  useEffect(() => {
    memoizedOnSearch(debouncedQuery);
  }, [debouncedQuery, memoizedOnSearch]);

  const handleClear = () => {
    setQuery('');
  };

  return (
    <Box sx={{ width: '100%', maxWidth: { xs: '100%', sm: 600 } }}>
      <TextField
        fullWidth
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by hotel name or booking reference..."
        variant="outlined"
        size="medium"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search color="action" />
            </InputAdornment>
          ),
          endAdornment: query && (
            <InputAdornment position="end">
              <IconButton
                aria-label="clear search"
                onClick={handleClear}
                edge="end"
                size="small"
              >
                <Clear />
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            bgcolor: 'background.paper',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: 1,
            },
            '&.Mui-focused': {
              boxShadow: 2,
            },
          },
        }}
      />
    </Box>
  );
}
