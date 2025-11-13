import React, { useCallback } from 'react';
import {
  Autocomplete,
  TextField,
  Box,
  Typography,
  CircularProgress,
  InputAdornment,
  IconButton,
  styled,
  Popper,
  Chip,
  Alert,
  Divider,
  alpha,
  Skeleton,
} from '@mui/material';
import {
  Search,
  Close,
  Hotel,
  LocationOn,
  History,
  TrendingUp,
  Clear,
  ErrorOutline,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { SearchOption } from './types';

const StyledPopper = styled(Popper)(({ theme }) => ({
  marginTop: theme.spacing(0.5),
  zIndex: 1400,
  '& .MuiAutocomplete-paper': {
    boxShadow: '0 12px 48px rgba(0, 0, 0, 0.15)',
    borderRadius: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    overflow: 'hidden',
    backgroundColor: theme.palette.background.paper,
  },
  '& .MuiAutocomplete-listbox': {
    maxHeight: '420px',
    padding: theme.spacing(1),
    '&::-webkit-scrollbar': {
      width: '8px',
    },
    '&::-webkit-scrollbar-track': {
      backgroundColor: 'transparent',
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: alpha(theme.palette.text.primary, 0.2),
      borderRadius: '4px',
      '&:hover': {
        backgroundColor: alpha(theme.palette.text.primary, 0.3),
      },
    },
  },
  '& .MuiAutocomplete-option': {
    borderRadius: theme.spacing(1.5),
    padding: `${theme.spacing(1.5)} !important`,
    marginBottom: theme.spacing(0.5),
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    '&:hover': {
      backgroundColor: alpha(theme.palette.primary.main, 0.08),
      transform: 'translateX(4px)',
    },
    '&[aria-selected="true"]': {
      backgroundColor: `${alpha(theme.palette.primary.main, 0.12)} !important`,
      transform: 'translateX(4px)',
    },
    '&.Mui-focused': {
      backgroundColor: alpha(theme.palette.primary.main, 0.08),
    },
  },
  '& .MuiAutocomplete-groupLabel': {
    backgroundColor: theme.palette.background.paper,
    color: theme.palette.text.secondary,
    fontWeight: 700,
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    padding: theme.spacing(2, 1.5, 1),
    position: 'sticky',
    top: 0,
    zIndex: 2,
    display: 'flex',
    alignItems: 'center',
    gap: 0.5,
  },
  '& .MuiAutocomplete-noOptions': {
    padding: theme.spacing(3),
    color: theme.palette.text.secondary,
  },
}));

const LoadingSkeleton = () => (
  <Box sx={{ p: 2 }}>
    {[1, 2, 3].map(i => (
      <Box key={i} sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
        <Skeleton variant="rounded" width={40} height={40} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="60%" />
          <Skeleton variant="text" width="40%" />
        </Box>
      </Box>
    ))}
  </Box>
);

interface DesktopAutocompleteProps {
  inputValue: string;
  onInputChange: (value: string) => void;
  options: SearchOption[];
  loading: boolean;
  error: string | null;
  recentSearches: SearchOption[];
  onReset?: () => void;
  onSaveToRecentSearches?: (option: SearchOption) => void;
  onClearRecentSearches?: () => void;
  autoFocus?: boolean;
  showCloseButton?: boolean;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  open?: boolean;
}

export const DesktopAutocomplete: React.FC<DesktopAutocompleteProps> = ({
  inputValue,
  onInputChange,
  options,
  loading,
  error,
  recentSearches,
  onReset,
  onSaveToRecentSearches,
  onClearRecentSearches,
  autoFocus = false,
  showCloseButton = false,
  inputRef,
  open,
}) => {
  const navigate = useNavigate();

  const handleOptionSelect = useCallback(
    (_event: React.SyntheticEvent, value: string | SearchOption | null) => {
      if (value && typeof value !== 'string') {
        // Save to recent searches
        onSaveToRecentSearches?.(value);

        // Navigate if it's a hotel
        if (value.type === 'hotel') {
          navigate(`/hotels/${value.hid}`);
          onReset?.();
        }
      }
    },
    [navigate, onReset, onSaveToRecentSearches]
  );

  const renderOption = (props: React.HTMLAttributes<HTMLLIElement>, option: SearchOption) => {
    const isHotel = option.type === 'hotel';
    const isRecent = !inputValue && recentSearches.some(s => s.id === option.id);

    return (
      <Box
        component="li"
        {...props}
        key={`${option.type}-${option.id}`}
        sx={{
          display: 'flex !important',
          alignItems: 'flex-start !important',
          gap: 1.5,
          cursor: 'pointer',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 44,
            height: 44,
            borderRadius: 2.5,
            background: isHotel
              ? theme =>
                  `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.15)}, ${alpha(
                    theme.palette.primary.main,
                    0.05
                  )})`
              : theme =>
                  `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.15)}, ${alpha(
                    theme.palette.secondary.main,
                    0.05
                  )})`,
            color: isHotel ? 'primary.main' : 'secondary.main',
            flexShrink: 0,
            transition: 'transform 0.2s',
            '&:hover': {
              transform: 'scale(1.05)',
            },
          }}
        >
          {isRecent ? (
            <History fontSize="small" />
          ) : isHotel ? (
            <Hotel fontSize="small" />
          ) : (
            <LocationOn fontSize="small" />
          )}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="body2"
            fontWeight={600}
            sx={{
              color: 'text.primary',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: '0.9rem',
              mb: 0.25,
            }}
          >
            {option.name}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
            }}
          >
            {isHotel ? (
              <>
                <LocationOn sx={{ fontSize: 13, color: 'text.secondary' }} />
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.75rem',
                  }}
                >
                  {option.regionName || 'Hotel'}
                </Typography>
              </>
            ) : (
              <>
                {option.countryCode && (
                  <Chip
                    label={option.countryCode}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      letterSpacing: '0.03em',
                    }}
                  />
                )}
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.75rem',
                  }}
                >
                  Destination
                </Typography>
              </>
            )}
          </Box>
        </Box>
      </Box>
    );
  };

  const getGroupLabel = (group: string) => {
    if (group === 'Recent') {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <History sx={{ fontSize: 14 }} />
            {group}
          </Box>
          {onClearRecentSearches && (
            <IconButton
              size="small"
              onClick={e => {
                e.stopPropagation();
                onClearRecentSearches();
              }}
              sx={{
                padding: 0.5,
                '&:hover': {
                  color: 'error.main',
                },
              }}
            >
              <Clear sx={{ fontSize: 14 }} />
            </IconButton>
          )}
        </Box>
      );
    }
    if (group === 'Hotels') {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Hotel sx={{ fontSize: 14 }} />
          {group}
        </Box>
      );
    }
    if (group === 'Destinations') {
      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <LocationOn sx={{ fontSize: 14 }} />
          {group}
        </Box>
      );
    }
    return group;
  };

  const allOptions = inputValue ? options : [...recentSearches];
  const groupBy = (option: SearchOption) => {
    if (!inputValue && recentSearches.some(s => s.id === option.id)) {
      return 'Recent';
    }
    return option.type === 'hotel' ? 'Hotels' : 'Destinations';
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      backgroundColor: 'background.paper',
      borderRadius: 3,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      '& fieldset': {
        borderColor: 'divider',
        borderWidth: '1.5px',
      },
      '&:hover fieldset': {
        borderColor: 'primary.main',
        borderWidth: '1.5px',
      },
      '&.Mui-focused': {
        boxShadow: (theme: any) =>
          `0 0 0 3px ${alpha(theme.palette.primary.main, 0.12)}, 0 4px 12px ${alpha(
            theme.palette.primary.main,
            0.15
          )}`,
        '& fieldset': {
          borderColor: 'primary.main',
          borderWidth: '2px',
        },
      },
    },
  };

  const getPlaceholder = () => {
    if (loading) return 'Searching...';
    if (error) return 'Try searching again...';
    return 'Search hotels and destinations...';
  };

  return (
    <Box sx={{ width: '100%', position: 'relative' }}>
      <Autocomplete
        freeSolo
        open={open !== undefined ? open : undefined}
        options={allOptions}
        loading={loading}
        inputValue={inputValue}
        onInputChange={(_event, newInputValue) => onInputChange(newInputValue)}
        onChange={handleOptionSelect}
        getOptionLabel={option => {
          if (typeof option === 'string') return option;
          return option.name;
        }}
        groupBy={groupBy}
        slots={{
          popper: StyledPopper,
        }}
        slotProps={{
          listbox: {
            sx: {
              '& .MuiAutocomplete-groupLabel': {
                '& > *': {
                  width: '100%',
                },
              },
            },
          },
        }}
        renderGroup={params => (
          <li key={params.key}>
            <Box className="MuiAutocomplete-groupLabel">{getGroupLabel(params.group)}</Box>
            <ul style={{ padding: 0 }}>{params.children}</ul>
            {params.group !== 'Recent' && <Divider sx={{ my: 1 }} />}
          </li>
        )}
        renderInput={params => (
          <TextField
            {...params}
            placeholder={getPlaceholder()}
            size="medium"
            autoFocus={autoFocus}
            inputRef={inputRef}
            error={!!error}
            slotProps={{
              input: {
                ...params.InputProps,
                startAdornment: (
                  <InputAdornment position="start">
                    <Search
                      fontSize="small"
                      sx={{
                        color: error ? 'error.main' : 'text.secondary',
                        transition: 'color 0.2s',
                      }}
                    />
                  </InputAdornment>
                ),
                endAdornment: (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    {loading && (
                      <CircularProgress
                        color="primary"
                        size={18}
                        sx={{
                          mr: 0.5,
                        }}
                      />
                    )}
                    {error && !loading && (
                      <ErrorOutline
                        fontSize="small"
                        sx={{
                          color: 'error.main',
                          mr: 0.5,
                        }}
                      />
                    )}
                    {showCloseButton && onReset && (
                      <IconButton
                        size="small"
                        onClick={onReset}
                        edge="end"
                        sx={{
                          padding: '6px',
                          transition: 'all 0.2s',
                          '&:hover': {
                            color: 'error.main',
                            backgroundColor: (theme: any) => alpha(theme.palette.error.main, 0.1),
                          },
                        }}
                        aria-label="Close search"
                      >
                        <Close fontSize="small" />
                      </IconButton>
                    )}
                    {!showCloseButton && params.InputProps.endAdornment}
                  </Box>
                ),
              },
            }}
            sx={{
              width: '100%',
              ...inputSx,
              ...(showCloseButton && {
                '& .MuiOutlinedInput-root': {
                  ...inputSx['& .MuiOutlinedInput-root'],
                },
              }),
            }}
          />
        )}
        renderOption={renderOption}
        noOptionsText={
          loading ? (
            <LoadingSkeleton />
          ) : error ? (
            <Alert
              severity="error"
              icon={<ErrorOutline />}
              sx={{
                borderRadius: 2,
                '& .MuiAlert-message': {
                  fontSize: '0.875rem',
                },
              }}
            >
              {error}
            </Alert>
          ) : inputValue.length < 2 && recentSearches.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <TrendingUp sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                Type at least 2 characters to search
              </Typography>
            </Box>
          ) : inputValue.length >= 2 ? (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <Search sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
              <Typography variant="body2" color="text.secondary" fontWeight={500}>
                No results found
              </Typography>
              <Typography variant="caption" color="text.disabled">
                Try a different search term
              </Typography>
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <History sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                No recent searches
              </Typography>
            </Box>
          )
        }
      />
    </Box>
  );
};
