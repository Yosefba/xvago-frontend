// src/pages/MyBookingsPage.tsx
import { Box, Container, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import { BookingsList } from '../components/Bookings/BookingsList';
import { useEffect, useState } from 'react';

export function MyBookingsPage() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (!isLoaded) {
    return null;
  }

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          flex: 1,
          overflow: 'auto',
          mt: 8,
        }}
      >
        <Box>
          <Container maxWidth="xl">
            {/* Header */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
              <Box sx={{ mb: 4 }}>
                <Typography
                  variant="h4"
                  component="h1"
                  sx={{
                    fontSize: { xs: '1.75rem', md: '2rem' },
                    fontWeight: 700,
                    color: '#18181b',
                    mb: 1,
                  }}
                >
                  My Bookings
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: '#71717a',
                    fontSize: '0.9375rem',
                  }}
                >
                  Manage your hotel reservations
                </Typography>
              </Box>
            </motion.div>

            {/* Main Content */}
            <BookingsList />
          </Container>
        </Box>
      </Box>
    </Box>
  );
}
