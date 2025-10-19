// src/components/LoadingOverlay.tsx
import { Backdrop, CircularProgress } from '@mui/material';
import React from 'react';

export const LoadingOverlay: React.FC<{ open: boolean }> = ({ open }) => (
  <Backdrop
    sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.modal + 1 }}
    open={open}
  >
    <CircularProgress color="inherit" />
  </Backdrop>
);
