// src/components/Bookings/Pagination.tsx
import React from 'react';
import { Box, Pagination as MuiPagination, useTheme, useMediaQuery } from '@mui/material';

interface PaginationProps {
  current: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ current, total, onChange }: PaginationProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  if (total <= 1) return null;

  const handleChange = (_event: React.ChangeEvent<unknown>, page: number) => {
    onChange(page);
    // Scroll to top smoothly when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <MuiPagination
        count={total}
        page={current}
        onChange={handleChange}
        color="primary"
        size={isMobile ? 'medium' : 'large'}
        showFirstButton
        showLastButton
        siblingCount={isMobile ? 0 : 1}
        boundaryCount={1}
        sx={{
          '& .MuiPaginationItem-root': {
            fontWeight: 600,
            transition: 'all 0.2s ease',
            '&:hover': {
              transform: 'scale(1.05)',
            },
          },
          '& .MuiPaginationItem-page.Mui-selected': {
            boxShadow: theme.shadows[2],
          },
        }}
      />
    </Box>
  );
}
