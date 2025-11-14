import React, { Suspense } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Box, Container, CircularProgress } from '@mui/material';
import { useSearch } from '../context/SearchContext';
import { useBooking } from '../components/hooks/useBooking';
import { LoadingOverlay } from '../components/common/LoadingOverlay';

// Lazy load PaymentForm to reduce initial bundle size
const PaymentForm = React.lazy(() =>
  import('../components/PaymentForm').then(mod => ({ default: mod.PaymentForm }))
);

/**
 * RegionPaymentPage handles the payment flow for hotel bookings
 * initiated from the region search results page.
 */
export const RegionPaymentPage = () => {
  const { countryName, regionName, regionId, hotelId } = useParams<{
    countryName: string;
    regionName: string;
    regionId: string;
    hotelId: string;
  }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getCheckInString, getCheckOutString, occupancy } = useSearch();

  const rateHash = searchParams.get('rateHash');
  const checkIn = getCheckInString();
  const checkOut = getCheckOutString();

  const { prebook, createBooking } = useBooking();

  // Navigate back to hotel detail page
  const handleBack = () => {
    navigate(`/hotels/${countryName}/${regionName}/${regionId}/${hotelId}`);
  };

  // Navigate to booking confirmation page on success
  const handleSuccess = (bookingReference: string) => {
    navigate(`/booking-confirmation/${bookingReference}`);
  };

  // Validation
  if (!rateHash || !hotelId || !checkIn || !checkOut) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Box sx={{ fontSize: '3rem', mb: 2 }}>⚠️</Box>
          <Box sx={{ fontSize: '1.25rem', fontWeight: 600, color: 'text.primary' }}>
            Missing Required Information
          </Box>
          <Box sx={{ color: 'text.secondary', mt: 1 }}>
            Unable to process payment. Please return to the hotel page and try again.
          </Box>
        </Box>
      </Container>
    );
  }

  return (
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
  );
};
