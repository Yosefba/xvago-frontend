'use client';

import { Suspense } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { Box, Container, CircularProgress } from '@mui/material';
import { useSearch } from '@/contexts/SearchContext';
import { useBooking } from '@/hooks/useBooking';
import { PaymentForm } from '@/components/PaymentForm';

/**
 * PaymentPage handles the payment flow for hotel bookings.
 * Route: /[locale]/hotels/[hotelId]/payment?rateHash=...
 * Example: /en/hotels/12345/payment?rateHash=abc123
 */
function PaymentPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { getCheckInString, getCheckOutString, occupancy } = useSearch();

  const hotelId = params?.hotelId as string;
  const rateHash = searchParams?.get('rateHash');
  const checkIn = getCheckInString();
  const checkOut = getCheckOutString();

  const { prebook, createBooking } = useBooking();

  // Navigate back to hotel detail page
  const handleBack = () => {
    router.push(`/hotels/${hotelId}`);
  };

  // Navigate to booking confirmation page on success
  const handleSuccess = (bookingReference: string) => {
    router.push(`/booking/${bookingReference}`);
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
    <Box
      sx={{
        flex: 1,
        overflow: 'auto',
      }}
    >
      <Container maxWidth="lg" sx={{ py: 3 }}>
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
      </Container>
    </Box>
  );
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '60vh',
          }}
        >
          <CircularProgress />
        </Box>
      }
    >
      <PaymentPageContent />
    </Suspense>
  );
}
