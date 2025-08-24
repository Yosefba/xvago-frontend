import { Box, Button, Typography, Stack } from '@mui/material';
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
export const DetailedButton = memo(function DetailedButton({
  photoPath,
  onOpen,
  label,
  checkIn,
  checkOut,
}: DetailedButtonProps) {
  const imgSrc = `https://photos.hotelbeds.com/giata/medium/${photoPath}`;

  return (
    <Button
      variant="outlined"
      onClick={onOpen}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        p: 1.5,
        textTransform: 'none',
        minWidth: 300,
        borderColor: (t) => t.palette.divider,
      }}
    >
      <Box
        component="img"
        src={imgSrc}
        alt={label}
        sx={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          objectFit: 'cover',
          mr: 1.5,
        }}
      />
      <Box sx={{ textAlign: 'left' }}>
        <Typography variant="body1" fontWeight="medium">
          {label}
        </Typography>
        <Stack direction="row" spacing={1.5} sx={{ mt: 0.5 }}>
          <Box>
            <Typography variant="caption" sx={{ display: 'block', opacity: 0.7 }}>
              Check-in
            </Typography>
            <Typography variant="caption" fontWeight="medium">
              {checkIn}
            </Typography>
          </Box>
          <Box>
            <Typography variant="caption" sx={{ display: 'block', opacity: 0.7 }}>
              Check-out
            </Typography>
            <Typography variant="caption" fontWeight="medium">
              {checkOut}
            </Typography>
          </Box>
        </Stack>
      </Box>
    </Button>
  );
});
