'use client';

import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Box, Paper, Typography, Button, Container } from '@mui/material';
import { useBookingStatus } from '../../../../hooks/useBookingStatus';
import { BookingStatusDisplay } from '../../../../components/BookingStatus/BookingStatusDisplay';

export default function BookingConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const bookingReference = params.bookingReference as string;

  const { bookingStatus, loading, error } = useBookingStatus({
    bookingReference: bookingReference || null,
    pollingInterval: 3000,
    enabled: !!bookingReference,
  });

  console.log('Booking Status:', bookingStatus);
  useEffect(() => {
    if (!bookingReference) {
      router.push('/');
    }
  }, [bookingReference, router]);

  if (!bookingReference) {
    return null;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: t => t.palette.background.paper,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: 6,
        px: 2,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            width: '100%',
            backgroundColor: t => t.palette.background.paper,
            border: '1px solid',
            borderColor: t => t.palette.divider,
            boxShadow: 1,
          }}
        >
          {/* Header */}
          <Box sx={{ mb: 4, textAlign: 'center' }}>
            <Typography
              variant="h5"
              sx={{
                mb: 1.5,
                fontWeight: 500,
                color: 'text.primary',
                letterSpacing: '-0.01em',
              }}
            >
              Booking Status
            </Typography>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 2,
                py: 0.75,
                backgroundColor: 'background.paper',
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                Reference
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.primary',
                  fontWeight: 600,
                  fontFamily: 'monospace',
                  fontSize: '0.9rem',
                }}
              >
                {bookingReference}
              </Typography>
            </Box>
          </Box>

          {/* Content */}
          <Box sx={{ mt: 4 }}>
            {error ? (
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    backgroundColor: 'error.light',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <Typography sx={{ fontSize: '1.5rem' }}>⚠️</Typography>
                </Box>
                <Typography
                  variant="h6"
                  sx={{
                    mb: 1,
                    color: 'error.main',
                    fontWeight: 500,
                    fontSize: '1.125rem',
                  }}
                >
                  Unable to Load Status
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    lineHeight: 1.6,
                  }}
                >
                  {error}
                </Typography>
              </Box>
            ) : loading && !bookingStatus ? (
              <BookingStatusDisplay status="processing" />
            ) : bookingStatus ? (
              <>
                <BookingStatusDisplay status={bookingStatus.status} errorMessage={bookingStatus.ratehawk?.errorMessage} />

                {/* Action Buttons */}
                {bookingStatus.status === 'confirmed' && (
                  <Box sx={{ mt: 4, textAlign: 'center' }}>
                    <Button
                      variant="contained"
                      onClick={() => router.push('/')}
                      size="large"
                      sx={{
                        backgroundColor: 'grey.800',
                        color: 'grey.50',
                        textTransform: 'none',
                        fontWeight: 500,
                        px: 4,
                        py: 1.25,
                        borderRadius: 2,
                        boxShadow: 'none',
                        '&:hover': {
                          backgroundColor: 'grey.900',
                          boxShadow: 'none',
                        },
                      }}
                    >
                      Return to Home
                    </Button>
                  </Box>
                )}

                {(bookingStatus.status === 'failed' || bookingStatus.status === 'payment_failed') && (
                  <Box sx={{ mt: 4, textAlign: 'center' }}>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => router.push('/')}
                      size="large"
                      sx={{
                        borderColor: '#cbd5e1',
                        textTransform: 'none',
                        fontWeight: 500,
                        px: 4,
                        py: 1.25,
                        borderRadius: 2,
                      }}
                    >
                      Back to Search
                    </Button>
                  </Box>
                )}
              </>
            ) : null}
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
