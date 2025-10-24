import { memo, useMemo } from 'react';
import { Box, Typography, ListItemButton, Divider, Skeleton, ListItemAvatar, Avatar, useTheme } from '@mui/material';
import { ArrowForwardIos, HotelOutlined } from '@mui/icons-material';

export interface DetailedButtonProps {
  /** Full path of the image hosted by Hotelbeds */
  photoPath: string;
  /** Click handler – opens the dialog */
  onOpen: () => void;
  /** Text displayed on the button */
  label: string;
  /** Check-in date string */
  checkIn: string;
  /** Check-out date string */
  checkOut: string;
}

/**
 * DetailedButton is a compact, accessible button that displays hotel search summary
 * with a preview image, label, and check-in/check-out dates.
 * Clicking it opens the full hotel search dialog.
 *
 * Features:
 * - Responsive design (adapts to xs, sm, md breakpoints)
 * - Graceful image loading with fallback
 * - Accessible keyboard navigation
 * - Smooth hover effects
 */
export const DetailedButton = memo(function DetailedButton({ photoPath, onOpen, label, checkIn, checkOut }: DetailedButtonProps) {
  const theme = useTheme();

  const imgSrc = useMemo(() => {
    if (!photoPath || photoPath.trim() === '') return null;
    return photoPath.replace('{size}', '320x175');
  }, [photoPath]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <ListItemButton
        onClick={onOpen}
        sx={{
          borderRadius: { xs: 2, sm: '8px 16px 16px 8px' },
          width: '100%',
          border: `1px solid ${theme.palette.divider}`,
          margin: theme.spacing(0.5, 0),
          px: 0,
          py: 0,
          alignItems: 'stretch',
          height: { xs: 110, sm: 120, md: 130 },
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            bgcolor: theme.palette.action.hover,
            boxShadow: '0 8px 24px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)',
            transform: 'translateY(-2px)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
          '&:focus-visible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: '-2px',
          },
          overflow: 'hidden',
        }}
      >
        <ListItemAvatar
          sx={{
            minWidth: { xs: 90, sm: 110, md: 130 },
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {imgSrc ? (
            <Avatar
              variant="square"
              src={imgSrc}
              alt={label}
              sx={{
                width: '100%',
                height: '100%',
                borderRadius: 0,
                bgcolor: 'grey.200',
                maxWidth: { xs: 100, md: 130 },
                aspectRatio: '1 / 1',
                objectFit: 'cover',
              }}
            >
              <HotelOutlined
                sx={{
                  fontSize: { xs: 32, sm: 40 },
                  color: 'grey.400',
                }}
              />
            </Avatar>
          ) : (
            <Skeleton
              variant="rectangular"
              animation="wave"
              sx={{
                width: '100%',
                height: '100%',
                borderRadius: 0,
              }}
            />
          )}
        </ListItemAvatar>

        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-around',
            px: { xs: 1.5, sm: 2 },
            py: 1,
            minWidth: 0,
          }}
        >
          <Typography
            variant="subtitle1"
            fontWeight="medium"
            sx={{
              lineHeight: 1.3,
              color: 'text.primary',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              fontSize: { xs: '0.875rem', sm: '1rem' },
            }}
          >
            {label}
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
            <Box>
              <Typography
                component="span"
                variant="caption"
                sx={{
                  opacity: 0.7,
                  mr: 0.5,
                  fontSize: { xs: '0.7rem', sm: '0.75rem' },
                }}
              >
                Check-in
              </Typography>
              <Typography component="span" variant="caption" fontWeight="medium" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                {checkIn}
              </Typography>
            </Box>

            <Box>
              <Typography
                component="span"
                variant="caption"
                sx={{
                  opacity: 0.7,
                  mr: 0.5,
                  fontSize: { xs: '0.7rem', sm: '0.75rem' },
                }}
              >
                Check-out
              </Typography>
              <Typography component="span" variant="caption" fontWeight="medium" sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                {checkOut}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Divider
          orientation="vertical"
          flexItem
          sx={{
            mx: { xs: 0.5, sm: 1 },
            my: 1,
            borderColor: 'divider',
            display: { xs: 'none', sm: 'block' },
          }}
        />
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            px: { xs: 1, sm: 1.5 },
            color: 'text.secondary',
          }}
        >
          <ArrowForwardIos sx={{ fontSize: { xs: 14, sm: 16 } }} />
        </Box>
      </ListItemButton>
    </Box>
  );
});
