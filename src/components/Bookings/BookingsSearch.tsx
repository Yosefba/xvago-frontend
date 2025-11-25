// src/components/Bookings/BookingsSearch.tsx
import { useState, useEffect, useCallback } from 'react';
import { TextField, InputAdornment, IconButton, Box } from '@mui/material';
import { Search, Clear } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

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
  const [isFocused, setIsFocused] = useState(false);
  const debouncedQuery = useDebounce(query, 400);

  const memoizedOnSearch = useCallback(onSearch, []);

  useEffect(() => {
    memoizedOnSearch(debouncedQuery);
  }, [debouncedQuery, memoizedOnSearch]);

  const handleClear = () => {
    setQuery('');
  };

  return (
    <Box sx={{ width: '100%' }}>
      <TextField
        fullWidth
        value={query}
        onChange={e => setQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder="Search by hotel name or booking reference..."
        variant="outlined"
        size="medium"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search sx={{ color: isFocused ? 'primary.main' : '#a1a1aa', fontSize: '1.25rem' }} />
            </InputAdornment>
          ),
          endAdornment: (
            <AnimatePresence>
              {query && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                >
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="clear search"
                      onClick={handleClear}
                      edge="end"
                      size="small"
                      sx={{
                        color: '#71717a',
                        '&:hover': {
                          bgcolor: '#f4f4f5',
                          color: '#18181b',
                        },
                      }}
                    >
                      <Clear fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                </motion.div>
              )}
            </AnimatePresence>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '& fieldset': {
              borderColor: '#e4e4e7',
              transition: 'border-color 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            },
            '&:hover fieldset': {
              borderColor: '#d4d4d8',
            },
            '&.Mui-focused fieldset': {
              borderColor: t => t.palette.primary.main,
              borderWidth: '2px',
            },
          },
        }}
      />
    </Box>
  );
}
