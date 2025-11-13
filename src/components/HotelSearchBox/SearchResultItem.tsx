import React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { Hotel, LocationOn } from '@mui/icons-material';
import { SearchOption } from './types';

interface SearchResultItemProps {
  option: SearchOption;
  onClick?: () => void;
}

export const SearchResultItem: React.FC<SearchResultItemProps> = ({ option, onClick }) => {
  const isHotel = option.type === 'hotel';

  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.5,
        p: 1.5,
        borderRadius: 2,
        cursor: 'pointer',
        transition: 'background-color 0.2s',
        '&:hover': {
          backgroundColor: 'action.hover',
        },
        '&:active': {
          backgroundColor: 'action.selected',
        },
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
