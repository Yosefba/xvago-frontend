'use client';

import React from 'react';
import { Box } from '@mui/material';

interface SearchPreviewWidgetProps {
  size?: 'mobile-compact' | 'medium' | 'large';
}

// TODO: Port full SearchPreviewWidget from src/components/SearchWidget/SearchPreviewWidget.tsx
// This component requires SearchContext to be ported first
export const SearchPreviewWidget: React.FC<SearchPreviewWidgetProps> = ({ size = 'medium' }) => {
  return (
    <Box sx={{ width: '100%' }}>
      {/* SearchPreviewWidget will be implemented when SearchContext is ported */}
    </Box>
  );
};
