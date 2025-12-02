import React from 'react';
import { Box, Typography } from '@mui/material';
import { Bath } from 'lucide-react';
import { motion } from 'framer-motion';

interface RoomInfoProps {
  roomName: string;
  bathroom?: string;
  showRoomAmenities?: Array<{ value: string; name: string }>;
}

export const RoomInfo: React.FC<RoomInfoProps> = React.memo(({ roomName, bathroom, showRoomAmenities }) => {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 0.61, 0.36, 1] }}>
      <Box sx={{ mb: { xs: 2.5, md: 3 } }}>
        <Typography
          variant="h6"
          component="h3"
          sx={{
            fontWeight: 600,
            color: '#09090b',
            fontSize: { xs: '1.25rem', md: '1.375rem' },
            mb: bathroom || showRoomAmenities ? 2 : 0,
            lineHeight: 1.25,
            letterSpacing: '-0.02em',
          }}
        >
          {roomName}
        </Typography>

        {bathroom && (
          <motion.div
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 2,
                py: 1,
                backgroundColor: '#ffffff',
                borderRadius: 1.5,
                border: '1px solid #e4e4e7',
                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.02)',
                mb: showRoomAmenities && showRoomAmenities.length > 0 ? 2 : 0,
              }}
            >
              <Bath size={16} style={{ color: '#52525b', strokeWidth: 1.75 }} />
              <Typography
                sx={{
                  color: '#3f3f46',
                  fontWeight: 500,
                  fontSize: '0.875rem',
                  letterSpacing: '-0.005em',
                }}
              >
                {bathroom}
              </Typography>
            </Box>
          </motion.div>
        )}

        {showRoomAmenities && showRoomAmenities.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
          >
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1,
              }}
            >
              {showRoomAmenities.map((amenity, index) => (
                <motion.div
                  key={amenity.value}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.3 + index * 0.05, ease: [0.22, 0.61, 0.36, 1] }}
                >
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      px: 2,
                      py: 1,
                      backgroundColor: '#ffffff',
                      borderRadius: 1.5,
                      border: '1px solid #e4e4e7',
                      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.02)',
                    }}
                  >
                    <Typography
                      sx={{
                        color: '#3f3f46',
                        fontWeight: 500,
                        fontSize: '0.875rem',
                        letterSpacing: '-0.005em',
                      }}
                    >
                      {amenity.name}
                    </Typography>
                  </Box>
                </motion.div>
              ))}
            </Box>
          </motion.div>
        )}
      </Box>
    </motion.div>
  );
});

RoomInfo.displayName = 'RoomInfo';
