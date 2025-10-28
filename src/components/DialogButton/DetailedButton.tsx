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
          borderRadius: { xs: 2, sm: 3 },
          width: { xs: '100%', md: 500 },
          border: `1px solid ${theme.palette.divider}`,
          margin: theme.spacing(0.5, 0),
          px: 0,
          py: 0,
          alignItems: 'stretch',
          height: { xs: 100, sm: 110, md: 120 },
          transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          bgcolor: theme.palette.background.paper,
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          '&:hover': {
            bgcolor: theme.palette.action.hover,
            boxShadow: '0 6px 20px rgba(0,0,0,0.1), 0 2px 6px rgba(0,0,0,0.06)',
            transform: 'translateY(-2px)',
            borderColor: theme.palette.divider,
          },
          '&:active': {
            transform: 'translateY(0)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          },
          '&:focus-visible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: '2px',
          },
          overflow: 'hidden',
        }}
      >
        <ListItemAvatar
          sx={{
            minWidth: { xs: 80, sm: 100, md: 120 },
            width: { xs: 80, sm: 100, md: 120 },
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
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
                borderRadius: { xs: '8px 0 0 8px', sm: '12px 0 0 12px' },
                bgcolor: 'grey.100',
                objectFit: 'cover',
              }}
            >
              <HotelOutlined
                sx={{
                  fontSize: { xs: 36, sm: 44, md: 48 },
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
                borderRadius: { xs: '8px 0 0 8px', sm: '12px 0 0 12px' },
              }}
            />
          )}
        </ListItemAvatar>

        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: { xs: 0.75, sm: 1 },
            px: { xs: 1.5, sm: 2, md: 2.5 },
            py: { xs: 1, sm: 1.5 },
            minWidth: 0,
          }}
        >
          <Typography
            variant="subtitle1"
            fontWeight={600}
            sx={{
              lineHeight: 1.3,
              color: 'text.primary',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              fontSize: { xs: '0.875rem', sm: '0.95rem', md: '1rem' },
            }}
          >
            {label}
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography
                component="span"
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.7rem', sm: '0.72rem', md: '0.75rem' },
                  fontWeight: 500,
                }}
              >
                Check-in:
              </Typography>
              <Typography
                component="span"
                variant="caption"
                fontWeight={600}
                sx={{
                  color: 'text.primary',
                  fontSize: { xs: '0.7rem', sm: '0.72rem', md: '0.75rem' },
                }}
              >
                {checkIn}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography
                component="span"
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '0.7rem', sm: '0.72rem', md: '0.75rem' },
                  fontWeight: 500,
                }}
              >
                Check-out:
              </Typography>
              <Typography
                component="span"
                variant="caption"
                fontWeight={600}
                sx={{
                  color: 'text.primary',
                  fontSize: { xs: '0.7rem', sm: '0.72rem', md: '0.75rem' },
                }}
              >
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
            my: { xs: 1.5, sm: 2 },
            borderColor: theme.palette.divider,
            display: { xs: 'none', sm: 'block' },
            opacity: 0.6,
          }}
        />
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            px: { xs: 1.5, sm: 2 },
            color: 'text.secondary',
            transition: 'color 0.2s ease',
            '.MuiListItemButton-root:hover &': {
              color: 'primary.main',
            },
          }}
        >
          <ArrowForwardIos
            sx={{
              fontSize: { xs: 16, sm: 18 },
              transition: 'transform 0.2s ease',
              '.MuiListItemButton-root:hover &': {
                transform: 'translateX(2px)',
              },
            }}
          />
        </Box>
      </ListItemButton>
    </Box>
  );
});
