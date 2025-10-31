import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Paper, Typography, Button, Container } from '@mui/material';
import { useBookingStatus } from '../components/hooks/useBookingStatus';
import { BookingStatusDisplay } from '../components/BookingStatus/BookingStatusDisplay';

export const BookingConfirmationPage: React.FC = () => {
  const { bookingReference } = useParams<{ bookingReference: string }>();
  const navigate = useNavigate();

  const { bookingStatus, loading, error } = useBookingStatus({
    bookingReference: bookingReference || null,
    pollingInterval: 3000,
    enabled: !!bookingReference,
  });

  // If no booking reference, redirect to home
  useEffect(() => {
    if (!bookingReference) {
      navigate('/');
    }
  }, [bookingReference, navigate]);

  if (!bookingReference) {
    return null;
  }

  return (
    <Container maxWidth="md">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          py: 4,
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            width: '100%',
            borderRadius: 2,
          }}
        >
          <Typography variant="h4" sx={{ mb: 3, textAlign: 'center', fontWeight: 600 }}>
            Booking Status
          </Typography>

          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
              Booking Reference: <strong>{bookingReference}</strong>
            </Typography>
          </Box>

          {error ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" color="error" sx={{ mb: 2 }}>
                Error Loading Booking Status
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {error}
              </Typography>
            </Box>
          ) : loading && !bookingStatus ? (
            <BookingStatusDisplay status="processing" />
          ) : bookingStatus ? (
            <>
              <BookingStatusDisplay
                status={bookingStatus.status}
                errorMessage={bookingStatus.ratehawk?.errorMessage}
              />

              {bookingStatus.status === 'confirmed' && (
                <Box sx={{ mt: 4, textAlign: 'center' }}>
                  <Button variant="contained" onClick={() => navigate('/')} size="large">
                    Return to Home
                  </Button>
                </Box>
              )}

              {(bookingStatus.status === 'failed' || bookingStatus.status === 'payment_failed') && (
                <Box sx={{ mt: 4, textAlign: 'center' }}>
                  <Button variant="outlined" onClick={() => navigate('/')} size="large">
                    Back to Search
                  </Button>
                </Box>
              )}
            </>
          ) : null}
        </Paper>
      </Box>
    </Container>
  );
};
