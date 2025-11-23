import React from 'react';
import { TextField, InputAdornment, IconButton, CircularProgress, Grow, alpha, useTheme } from '@mui/material';
import { Close, ErrorOutline } from '@mui/icons-material';
import { Search } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  loading?: boolean;
  error?: string | null;
  autoFocus?: boolean;
  placeholder?: string;
  size?: 'small' | 'medium';
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onFocus?: () => void;
  onBlur?: () => void;
  sx?: any;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  loading = false,
  error = null,
  autoFocus = false,
  placeholder,
  size = 'medium',
  inputRef,
  onFocus,
  onBlur,
  sx,
}) => {
  const getPlaceholder = () => {
    if (placeholder) return placeholder;
    if (loading) return 'Searching...';
    if (error) return 'Try searching again...';
    return 'Search hotels and destinations...';
  };
  const theme = useTheme();
  return (
    <TextField
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={getPlaceholder()}
      size={size}
      autoFocus={autoFocus}
      fullWidth
      error={!!error}
      inputRef={inputRef}
      onFocus={onFocus}
      onBlur={onBlur}
      variant="outlined"
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Search
                color={error ? theme.palette.error.main : theme.palette.text.secondary}
                style={{ transition: 'color 0.2s' }}
                size={25}
              />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              {loading && <CircularProgress color="primary" size={20} sx={{ mr: 1 }} />}
              {error && !loading && <ErrorOutline fontSize="small" sx={{ color: 'error.main', mr: 1 }} />}
              {
                <Grow in={!!value} timeout={300}>
                  <IconButton
                    size="small"
                    onClick={() => onChange('')}
                    edge="end"
                    sx={{
                      padding: '4px',
                      transition: 'all 0.2s',
                      '&:hover': {
                        backgroundColor: theme => alpha(theme.palette.primary.main, 0.1),
                      },
                    }}
                  >
                    <Close fontSize="small" />
                  </IconButton>
                </Grow>
              }
            </InputAdornment>
          ),
        },
      }}
      sx={{
        '& .MuiOutlinedInput-root': {
          minHeight: 60,
          borderRadius: 8,
          backgroundColor: 'background.paper',
          cursor: 'pointer',
          height: '100%',
          '& fieldset': {
            border: 'none',
          },
          '&:hover fieldset': {
            border: 'none',
          },
          '&.Mui-focused fieldset': {
            border: 'none',
          },
          '&.Mui-error fieldset': {
            border: 'none',
          },
        },
        '& .MuiOutlinedInput-input': {
          cursor: 'pointer',
        },
        ...sx,
      }}
    />
  );
};
