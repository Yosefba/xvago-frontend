import React from 'react';
import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';

interface RoomHeaderProps {
  roomCount: number;
}

export const RoomHeader: React.FC<RoomHeaderProps> = React.memo(({ roomCount }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 0.61, 0.36, 1] }}
    >
      <Box
        sx={{
          mb: { xs: 3, md: 4.5 },
          px: { xs: 2, md: 0 },
          borderBottom: '1px solid',
          borderColor: '#f4f4f5',
          pb: { xs: 2.5, md: 3 }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5, mb: 1 }}>
          <Typography
            variant="h4"
            component="h2"
            sx={{
              fontWeight: 600,
              color: '#09090b',
              fontSize: { xs: '1.5rem', md: '1.875rem' },
              letterSpacing: '-0.03em',
              lineHeight: 1.2,
            }}
          >
            Available Rooms
          </Typography>
          <Box
            sx={{
              px: 2,
              py: 0.75,
              backgroundColor: '#fafafa',
              borderRadius: 2,
              border: '1px solid #e4e4e7',
            }}
          >
            <Typography
              sx={{
                color: '#52525b',
                fontWeight: 600,
                fontSize: '0.8125rem',
                letterSpacing: '0.01em',
              }}
            >
              {roomCount} {roomCount === 1 ? 'ROOM' : 'ROOMS'}
            </Typography>
          </Box>
        </Box>
        <Typography
          sx={{
            color: '#71717a',
            fontSize: '0.9375rem',
            fontWeight: 400,
            lineHeight: 1.5,
          }}
        >
          Compare options and select the perfect room for your stay
        </Typography>
      </Box>
    </motion.div>
  );
});

RoomHeader.displayName = 'RoomHeader';
