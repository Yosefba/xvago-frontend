// src/pages/MyBookingsPage.tsx
import { Box, Container } from '@mui/material';
import { BookingsList } from '../components/Bookings/BookingsList';

export function MyBookingsPage() {
  return (
    <Box
      sx={{
        py: { xs: 3, md: 5 },
        px: { xs: 2, sm: 3, md: 4 },
        mt: 8,
        overflowY: 'auto',
        flex: 1,
      }}
    >
      <Container maxWidth="xl">
        <BookingsList />
      </Container>
    </Box>
  );
}
