// src/pages/MyBookingsPage.tsx
import React from 'react';
import { Box, Container } from '@mui/material';
import { BookingsList } from '../components/Bookings/BookingsList';

export function MyBookingsPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        py: { xs: 3, md: 5 },
      }}
    >
      <Container maxWidth="xl">
        <BookingsList />
      </Container>
    </Box>
  );
}
