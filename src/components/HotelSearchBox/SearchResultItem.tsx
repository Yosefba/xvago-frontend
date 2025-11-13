import React from 'react';
import { Box, Typography, Chip, alpha } from '@mui/material';
import { Hotel, LocationOn, History } from '@mui/icons-material';
import { SearchOption } from './types';

interface SearchResultItemProps {
  option: SearchOption;
  onClick?: () => void;
  isRecent?: boolean;
}

export const SearchResultItem: React.FC<SearchResultItemProps> = ({ option, onClick, isRecent = false }) => {
  const isHotel = option.type === 'hotel';

  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.5,
        p: 1.5,
        borderRadius: 2.5,
        cursor: 'pointer',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: 0,
          backgroundColor: 'primary.main',
          transition: 'width 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        },
        '&:hover': {
          backgroundColor: (theme: any) => alpha(theme.palette.primary.main, 0.06),
          transform: 'translateX(4px)',
          '&::before': {
            width: '3px',
          },
        },
        '&:active': {
          backgroundColor: (theme: any) => alpha(theme.palette.primary.main, 0.12),
          transform: 'translateX(2px)',
        },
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
            ? (theme: any) =>
                `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.15)}, ${alpha(
                  theme.palette.primary.main,
                  0.05
                )})`
            : (theme: any) =>
                `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.15)}, ${alpha(
                  theme.palette.secondary.main,
                  0.05
                )})`,
          color: isHotel ? 'primary.main' : 'secondary.main',
          flexShrink: 0,
          transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            borderRadius: 'inherit',
            border: '2px solid transparent',
            transition: 'border-color 0.2s',
          },
          '&:hover': {
            transform: 'scale(1.08) rotate(5deg)',
            '&::after': {
              borderColor: isHotel
                ? (theme: any) => alpha(theme.palette.primary.main, 0.3)
                : (theme: any) => alpha(theme.palette.secondary.main, 0.3),
            },
          },
        }}
      >
        {isRecent ? <History fontSize="small" /> : isHotel ? <Hotel fontSize="small" /> : <LocationOn fontSize="small" />}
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
            letterSpacing: '-0.01em',
          }}
        >
          {option.name}
        </Typography>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            mt: 0.5,
          }}
        >
          {isHotel ? (
            <>
              <LocationOn
                sx={{
                  fontSize: 13,
                  color: 'text.secondary',
                  opacity: 0.8,
                }}
              />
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
                    backgroundColor: (theme: any) => alpha(theme.palette.secondary.main, 0.12),
                    color: 'secondary.main',
                    '&:hover': {
                      backgroundColor: (theme: any) => alpha(theme.palette.secondary.main, 0.2),
                    },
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
