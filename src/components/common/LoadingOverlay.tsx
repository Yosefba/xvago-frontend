import { Backdrop, CircularProgress } from '@mui/material';
import { memo } from 'react';

interface LoadingOverlayProps {
  open: boolean;
}

/**
 * A thin wrapper around MUI Backdrop that can be used anywhere.
 */
export const LoadingOverlay = memo(function LoadingOverlay({
  open,
}: LoadingOverlayProps) {
  return (
    <Backdrop open={open} sx={{ color: '#fff', zIndex: (t) => t.zIndex.drawer + 1 }}>
      <CircularProgress color="inherit" />
    </Backdrop>
  );
});
