import { ArrowForwardIos, FilterList, Refresh } from '@mui/icons-material';
import {
  Box,
  Button,
  Typography,
  Stack,
  CardActionArea,
  ListItemButton,
  Divider,
  Skeleton,
  ListItemAvatar,
  Avatar,
  useTheme,
} from '@mui/material';
import { memo } from 'react';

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
 * A small, accessible button that shows a circular preview image + label and dates.
 */
export const DetailedButton = memo(function DetailedButton({ photoPath, onOpen, label, checkIn, checkOut }: DetailedButtonProps) {
  const imgSrc = `https://photos.hotelbeds.com/giata/bigger/${photoPath ?? ''}`;
  const theme = useTheme();
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        {/* Additional filter chips can be added here */}
        <Button
          variant="outlined"
          size="small"
          sx={{
            borderRadius: 3,
            borderColor: 'divider',
          }}
        >
          Dates
        </Button>
        <Button
          variant="outlined"
          size="small"
          sx={{
            borderRadius: 3,
            borderColor: 'divider',
          }}
        >
          Guests
        </Button>
      </Box>

      <ListItemButton
        onClick={onOpen}
        sx={{
          borderRadius: '8px 16px 16px 8px',
          width: '100%',
          border: `1px solid ${theme.palette.divider}`,
          margin: theme.spacing(0.5, 0),
          px: 0,
          py: 0,
          alignItems: 'stretch',
          height: { xs: 120, sm: 120 },
          transition: 'box-shadow 0.2s ease-in-out, background-color 0.2s ease-in-out',
          '&:hover': {
            bgcolor: theme.palette.action.hover,
            boxShadow: '0 12px 36px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04)',
          },
          '&:focus-visible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: '-2px',
          },
          overflow: 'hidden',
        }}
      >
        <ListItemAvatar sx={{ minWidth: { xs: 100, sm: 130 }, mr: 2 }}>
          {imgSrc ? (
            <Avatar
              variant="square"
              src={imgSrc}
              alt={label}
              sx={{
                width: '100%',
                height: '100%',
                maxWidth: { xs: 100, md: 130 },
                aspectRatio: '1 / 1',
                objectFit: 'cover',
              }}
            >
              <Refresh
                sx={{
                  position: 'absolute',
                  width: 30,
                  height: 30,
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  color: 'white',
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                  borderRadius: '50%',
                  padding: '4px',
                }}
              />
            </Avatar>
          ) : (
            <Skeleton
              variant="rectangular"
              sx={{
                width: '100%',
                maxWidth: 130,
                height: '100%',
                aspectRatio: '1 / 1',
                objectFit: 'cover',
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
          }}
        >
          <Typography variant="subtitle1" fontWeight="medium" sx={{ lineHeight: 1.2 }}>
            {label}
          </Typography>

          <Stack direction={{ xs: 'column' }} spacing={0} sx={{ minHeight: 5 }}>
            <Box>
              <Typography variant="caption" sx={{ opacity: 0.7, mr: 1 }}>
                Check‑in
              </Typography>
              <Typography variant="caption" fontWeight="medium">
                {checkIn}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" sx={{ opacity: 0.7, mr: 1 }}>
                Check‑out
              </Typography>
              <Typography variant="caption" fontWeight="medium">
                {checkOut}
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Divider orientation="vertical" flexItem sx={{ mx: 1, my: 0.5, borderColor: 'divider' }} />
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            px: 0.5,
            color: 'text.secondary',
          }}
        >
          <ArrowForwardIos sx={{ fontSize: 16 }} />
        </Box>
      </ListItemButton>
    </Box>
  );
});
