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

  useEffect(() => {
    if (!bookingReference) {
      navigate('/');
    }
  }, [bookingReference, navigate]);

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
                color: '#1a2332',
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
                backgroundColor: '#f8f9fb',
                borderRadius: 2,
                border: '1px solid #e8ecf1',
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: '#64748b',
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
                  color: '#334155',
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
                    backgroundColor: '#fef2f2',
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
                    color: '#dc2626',
                    fontWeight: 500,
                    fontSize: '1.125rem',
                  }}
                >
                  Unable to Load Status
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: '#64748b',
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
                      onClick={() => navigate('/')}
                      size="large"
                      sx={{
                        backgroundColor: '#334155',
                        color: '#ffffff',
                        textTransform: 'none',
                        fontWeight: 500,
                        px: 4,
                        py: 1.25,
                        borderRadius: 2,
                        boxShadow: 'none',
                        '&:hover': {
                          backgroundColor: '#1e293b',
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
                      onClick={() => navigate('/')}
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
};
