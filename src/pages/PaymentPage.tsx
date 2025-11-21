import React, { Suspense } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Box, Container } from '@mui/material';
import { useSearch } from '../context/SearchContext';
import { useBooking } from '../components/hooks/useBooking';
import { LoadingOverlay } from '../components/common/LoadingOverlay';

// Lazy load PaymentForm to reduce initial bundle size
const PaymentForm = React.lazy(() => import('../components/PaymentForm').then(mod => ({ default: mod.PaymentForm })));

/**
 * PaymentPage handles the payment flow for hotel bookings.
 * Supports both direct hotel routes and region-based routes:
 * - /hotels/:hotelId/payment
 * - /hotels/:countryName/:regionName/:regionId/:hotelId/payment
 */
export const PaymentPage = () => {
  const { countryName, regionName, regionId, hotelId } = useParams<{
    countryName?: string;
    regionName?: string;
    regionId?: string;
    hotelId: string;
  }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getCheckInString, getCheckOutString, occupancy } = useSearch();

  const rateHash = searchParams.get('rateHash');
  const checkIn = getCheckInString();
  const checkOut = getCheckOutString();

  const { prebook, createBooking } = useBooking();

  // Navigate back to hotel detail page - dynamically construct URL
  const handleBack = () => {
    if (countryName && regionName && regionId) {
      // Region-based route
      navigate(`/hotels/${countryName}/${regionName}/${regionId}/${hotelId}`);
    } else {
      // Direct hotel route
      navigate(`/hotels/${hotelId}`);
    }
  };

  // Navigate to booking confirmation page on success
  const handleSuccess = (bookingReference: string) => {
    navigate(`/booking/${bookingReference}`);
  };

  // Validation
  if (!rateHash || !hotelId || !checkIn || !checkOut) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Box sx={{ fontSize: '3rem', mb: 2 }}>⚠️</Box>
          <Box sx={{ fontSize: '1.25rem', fontWeight: 600, color: 'text.primary' }}>Missing Required Information</Box>
          <Box sx={{ color: 'text.secondary', mt: 1 }}>Unable to process payment. Please return to the hotel page and try again.</Box>
        </Box>
      </Container>
    );
  }

  return (
    <Box
      sx={{
        flex: 1,
        overflow: 'auto',
      }}
    >
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Suspense fallback={<LoadingOverlay open={true} />}>
          <PaymentForm
            rateHash={rateHash}
            hotelId={hotelId}
            checkIn={checkIn}
            checkOut={checkOut}
            guests={occupancy}
            onBack={handleBack}
            onSuccess={handleSuccess}
            prebook={prebook}
            createBooking={createBooking}
          />
        </Suspense>
      </Container>
    </Box>
  );
};
