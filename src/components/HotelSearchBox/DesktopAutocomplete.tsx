import React from 'react';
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
} from '@mui/material';
import { Search, Close, Hotel, LocationOn } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { SearchOption } from './types';

const StyledPopper = styled(Popper)(({ theme }) => ({
  marginTop: theme.spacing(1),
  '& .MuiAutocomplete-paper': {
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
    borderRadius: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    overflow: 'hidden',
  },
  '& .MuiAutocomplete-listbox': {
    maxHeight: '400px',
  },
  '& .MuiAutocomplete-option': {
    borderRadius: theme.spacing(1),
    padding: theme.spacing(1.5),
    marginBottom: theme.spacing(0.5),
    '&:hover': {
      backgroundColor: theme.palette.action.hover,
    },
    '&[aria-selected="true"]': {
      backgroundColor: theme.palette.action.selected,
    },
  },
  '& .MuiAutocomplete-groupLabel': {
    backgroundColor: theme.palette.background.default,
    color: theme.palette.text.secondary,
    fontWeight: 600,
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    padding: theme.spacing(1.5, 1.5, 0.5),
    position: 'sticky',
    top: 0,
    zIndex: 1,
  },
}));

interface DesktopAutocompleteProps {
  inputValue: string;
  onInputChange: (value: string) => void;
  options: SearchOption[];
  loading: boolean;
  onReset?: () => void;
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
  onReset,
  autoFocus = false,
  showCloseButton = false,
  inputRef,
  open,
}) => {
  const navigate = useNavigate();

  const handleOptionSelect = (_event: React.SyntheticEvent, value: string | SearchOption | null) => {
    if (value && typeof value !== 'string' && value.type === 'hotel') {
      navigate(`/hotels/${value.hid}`);
      onReset?.();
    }
  };

  const renderOption = (props: React.HTMLAttributes<HTMLLIElement>, option: SearchOption) => {
    const isHotel = option.type === 'hotel';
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
            width: 40,
            height: 40,
            borderRadius: 2,
            backgroundColor: isHotel ? 'primary.lighter' : 'secondary.lighter',
            color: isHotel ? 'primary.main' : 'secondary.main',
            flexShrink: 0,
          }}
        >
          {isHotel ? <Hotel fontSize="small" /> : <LocationOn fontSize="small" />}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="body2"
            fontWeight={500}
            sx={{
              color: 'text.primary',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {option.name}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              mt: 0.25,
            }}
          >
            {isHotel ? (
              <>
                <LocationOn sx={{ fontSize: 14 }} />
                {option.regionName}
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
                      fontWeight: 600,
                    }}
                  />
                )}
                Destination
              </>
            )}
          </Typography>
        </Box>
      </Box>
    );
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      backgroundColor: 'background.paper',
      borderRadius: 3,
      transition: 'all 0.2s',
      '&:hover fieldset': {
        borderColor: 'primary.main',
      },
      '&.Mui-focused fieldset': {
        borderColor: 'primary.main',
        borderWidth: '2px',
      },
    },
  };

  return (
    <Autocomplete
      freeSolo
      open={open !== undefined ? open : undefined}
      options={options}
      loading={loading}
      inputValue={inputValue}
      onInputChange={(_event, newInputValue) => onInputChange(newInputValue)}
      onChange={handleOptionSelect}
      getOptionLabel={option => {
        if (typeof option === 'string') return option;
        return option.name;
      }}
      groupBy={option => (option.type === 'hotel' ? 'Hotels' : 'Destinations')}
      slots={{
        popper: StyledPopper,
      }}
      renderInput={params => (
        <TextField
          {...params}
          placeholder="Search hotels and destinations..."
          size="small"
          autoFocus={autoFocus}
          inputRef={inputRef}
          slotProps={{
            input: {
              ...params.InputProps,
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
              endAdornment: (
                <>
                  {loading ? <CircularProgress color="inherit" size={18} /> : null}
                  {showCloseButton && onReset && (
                    <IconButton
                      size="small"
                      onClick={onReset}
                      edge="end"
                      sx={{
                        padding: '4px',
                        transition: 'color 0.2s',
                        '&:hover': {
                          color: 'error.main',
                        },
                      }}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  )}
                  {!showCloseButton && params.InputProps.endAdornment}
                </>
              ),
            },
          }}
          sx={{
            width: '100%',
            ...inputSx,
            ...(showCloseButton && {
              '& .MuiOutlinedInput-root': {
                ...inputSx['& .MuiOutlinedInput-root'],
                boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
                '& fieldset': {
                  borderColor: 'primary.main',
                },
              },
            }),
          }}
        />
      )}
      renderOption={renderOption}
      noOptionsText={inputValue.length < 2 ? 'Type at least 2 characters to search' : 'No results found'}
    />
  );
};
