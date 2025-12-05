'use client';

import React from 'react';
import { Box } from '@mui/material';

interface DialogButtonProps {
  id: string;
  data: any;
  metadata: any;
}

// Placeholder component for custom assistant messages
// TODO: Implement full DialogButton functionality if needed
export const DialogButton: React.FC<DialogButtonProps> = ({ id, data, metadata }) => {
  return (
    <Box sx={{ p: 1 }}>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </Box>
  );
};
