'use client';

// components/Bookings/Pagination.tsx
import { Box, Pagination as MuiPagination, useMediaQuery } from '@mui/material';
import { motion } from 'framer-motion';

interface PaginationProps {
  current: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ current, total, onChange }: PaginationProps) {
  const isMobile = useMediaQuery('(max-width:600px)');

  if (total <= 1) return null;

  const handleChange = (_event: React.ChangeEvent<unknown>, page: number) => {
    onChange(page);
    // Smooth scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="text-foreground text-base leading-relaxed"
    >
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
          size={isMobile ? 'medium' : 'large'}
          showFirstButton
          showLastButton
          siblingCount={isMobile ? 0 : 1}
          boundaryCount={1}
          sx={{
            '& .MuiPaginationItem-root': {
              fontWeight: 500,
              color: 'text.secondary',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: 'action.hover',
                borderColor: 'action.focus',
              },
            },
            '& .MuiPaginationItem-page.Mui-selected': {
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              borderColor: 'primary.main',
              fontWeight: 600,
              '&:hover': {
                bgcolor: 'primary.dark',
                borderColor: 'primary.dark',
              },
            },
            '& .MuiPaginationItem-ellipsis': {
              color: 'text.disabled',
              border: 'none',
            },
          }}
        />
      </Box>
    </motion.div>
  );
}
