// src/components/Bookings/Pagination.tsx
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
              color: '#71717a',
              border: '1px solid #e4e4e7',
              borderRadius: 2,
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: '#f4f4f5',
                borderColor: '#d4d4d8',
              },
            },
            '& .MuiPaginationItem-page.Mui-selected': {
              bgcolor: '#2563eb',
              color: '#fff',
              borderColor: '#2563eb',
              fontWeight: 600,
              '&:hover': {
                bgcolor: '#1d4ed8',
                borderColor: '#1d4ed8',
              },
            },
            '& .MuiPaginationItem-ellipsis': {
              color: '#a1a1aa',
              border: 'none',
            },
          }}
        />
      </Box>
    </motion.div>
  );
}
