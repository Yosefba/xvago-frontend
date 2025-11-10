import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Skeleton, Alert, Button, CircularProgress, TextField } from '@mui/material';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { StripeElementsOptions } from '@stripe/stripe-js';
import { PrebookResponse, RoomOccupancyConfig } from '../../types/general';
import { BookingResponse, Guest } from '../../types/booking-api';
import { GuestData } from '../hooks/useBooking';
import { HotelPageDto } from '../../types/hotelPageDto';
import { CustomerDetailsForm } from './CustomerDetailsForm';
import { HotelInfoSummary } from './HotelInfoSummary';
import { BookingSummary } from './BookingSummary';
import { stripePromise } from '../../lib/stripe';
import { getHotelPage } from '../../api/hotelApi';

interface CustomerDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

interface PaymentFormProps {
  rateHash: string;
  hotelId: string;
  checkIn: string;
  checkOut: string;
  guests: RoomOccupancyConfig;
  onBack: () => void;
  onSuccess: (bookingReference: string) => void;
  prebook: (input: { hash: string; roomOccupancy: RoomOccupancyConfig }) => Promise<PrebookResponse>;
  createBooking: (prebookId: string, guestData: GuestData) => Promise<BookingResponse>;
}

interface CheckoutFormProps {
  customerDetails: CustomerDetails;
  prebookData: PrebookResponse | null;
  checkIn: string;
  checkOut: string;
  createBooking: (prebookId: string, guestData: GuestData) => Promise<BookingResponse>;
  onPaymentSuccess: (bookingReference: string) => void;
  onDetailsLock: () => void;
  isDetailsLocked: boolean;
  resetTrigger: number;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({
  customerDetails,
  prebookData,
  checkIn,
  checkOut,
  createBooking,
  onPaymentSuccess,
  onDetailsLock,
  isDetailsLocked,
  resetTrigger,
}) => {
  const [clientSecret, setClientSecret] = useState<string>('');
  const [bookingReference, setBookingReference] = useState<string>('');
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Reset payment state when resetTrigger changes (when details are unlocked)
  useEffect(() => {
    setClientSecret('');
    setBookingReference('');
    setBookingError(null);
  }, [resetTrigger]);

  // Show Stripe payment form if we have a client secret
  if (clientSecret && bookingReference) {
    return (
      <Elements
        stripe={stripePromise}
        options={{
          clientSecret,
          appearance: {
            theme: 'stripe',
            variables: {
              colorPrimary: '#2563eb',
              colorBackground: '#ffffff',
              colorText: '#1f2937',
              colorDanger: '#dc2626',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              borderRadius: '8px',
            },
          },
        }}
      >
        <StripePaymentForm
          customerDetails={customerDetails}
          prebookData={prebookData}
          bookingReference={bookingReference}
          onPaymentSuccess={onPaymentSuccess}
        />
      </Elements>
    );
  }

  // Show button to create booking and initialize payment
  const handleCreateBooking = async () => {
    if (!prebookData) {
      return;
    }

    if (!customerDetails.firstName || !customerDetails.lastName || !customerDetails.email || !customerDetails.phone) {
      setBookingError('Please fill in all required fields');
      return;
    }

    setIsCreatingBooking(true);
    setBookingError(null);

    try {
      // Build guest data
      const holder: Guest = {
        firstName: customerDetails.firstName,
        lastName: customerDetails.lastName,
      };

      const guestData: GuestData = {
        holder,
        email: customerDetails.email,
        phone: customerDetails.phone,
        checkIn,
        checkOut,
      };

      console.log('[CheckoutForm] Creating booking...');
      const bookingResponse = await createBooking(prebookData.prebookId, guestData);

      setClientSecret(bookingResponse.clientSecret);
      setBookingReference(bookingResponse.bookingReference);

      // Lock customer details after successful booking creation
      onDetailsLock();

      console.log('[CheckoutForm] Booking created successfully');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create booking';
      setBookingError(errorMessage);
    } finally {
      setIsCreatingBooking(false);
    }
  };

  return (
    <>
      {bookingError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {bookingError}
        </Alert>
      )}

      <Button
        onClick={handleCreateBooking}
        variant="contained"
        fullWidth
        size="large"
        disabled={
          isCreatingBooking ||
          !customerDetails.firstName ||
          !customerDetails.lastName ||
          !customerDetails.email ||
          !customerDetails.phone
        }
        sx={{
          py: 1.5,
          fontSize: '1rem',
          fontWeight: 600,
          textTransform: 'none',
          borderRadius: 2,
          backgroundColor: '#2563eb',
          '&:hover': {
            backgroundColor: '#1d4ed8',
          },
        }}
      >
        {isCreatingBooking ? (
          <>
            <CircularProgress size={20} sx={{ mr: 1, color: 'white' }} />
            Creating Booking...
          </>
        ) : (
          `Continue to Payment`
        )}
      </Button>
    </>
  );
};

// Separate component for Stripe payment form that uses Stripe hooks
interface StripePaymentFormProps {
  customerDetails: CustomerDetails;
  prebookData: PrebookResponse | null;
  bookingReference: string;
  onPaymentSuccess: (bookingReference: string) => void;
}

const StripePaymentForm: React.FC<StripePaymentFormProps> = ({ customerDetails, prebookData, bookingReference, onPaymentSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setPaymentError(null);

    try {
      console.log('[StripePaymentForm] Confirming payment...');

      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/booking/${bookingReference}`,
          payment_method_data: {
            billing_details: {
              name: `${customerDetails.firstName} ${customerDetails.lastName}`,
              email: customerDetails.email,
              phone: customerDetails.phone,
            },
          },
        },
        redirect: 'if_required',
      });

      if (error) {
        setPaymentError(error.message || 'An error occurred during payment');
        setIsProcessing(false);
      } else {
        // Payment successful
        onPaymentSuccess(bookingReference);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setPaymentError(errorMessage);
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Box sx={{ mb: 3 }}>
        <PaymentElement
          options={{
            layout: 'tabs',
          }}
        />
      </Box>

      {paymentError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {paymentError}
        </Alert>
      )}

      <Button
        type="submit"
        variant="contained"
        fullWidth
        size="large"
        disabled={!stripe || isProcessing}
        sx={{
          py: 1.5,
          fontSize: '1rem',
          fontWeight: 600,
          textTransform: 'none',
          borderRadius: 2,
          backgroundColor: '#2563eb',
          '&:hover': {
            backgroundColor: '#1d4ed8',
          },
        }}
      >
        {isProcessing ? (
          <>
            <CircularProgress size={20} sx={{ mr: 1, color: 'white' }} />
            Processing...
          </>
        ) : (
          `Pay ${prebookData?.rate.currency} ${prebookData?.rate.amount}`
        )}
      </Button>
    </form>
  );
};

export const PaymentForm: React.FC<PaymentFormProps> = ({
  rateHash,
  hotelId,
  checkIn,
  checkOut,
  guests,
  onBack,
  onSuccess,
  prebook,
  createBooking,
}) => {
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });

  const [hotelData, setHotelData] = useState<HotelPageDto | null>(null);
  const [hotelLoading, setHotelLoading] = useState(true);
  const [hotelError, setHotelError] = useState<string | null>(null);

  const [prebookData, setPrebookData] = useState<PrebookResponse | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(true);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // State for locking/unlocking customer details
  const [isDetailsLocked, setIsDetailsLocked] = useState(false);
  const [resetTrigger, setResetTrigger] = useState(0);

  // Fetch hotel details independently
  useEffect(() => {
    const fetchHotelData = async () => {
      setHotelLoading(true);
      setHotelError(null);

      try {
        const hid = Number(hotelId);
        const hotel = await getHotelPage({ hid, checkin: checkIn, checkout: checkOut, guests });
        setHotelData(hotel);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load hotel details';
        console.error('[PaymentForm] Hotel fetch error:', err);
        setHotelError(errorMessage);
      } finally {
        setHotelLoading(false);
      }
    };

    fetchHotelData();
  }, [hotelId, checkIn, checkOut, guests]);

  // Fetch prebook when the page loads
  useEffect(() => {
    const initializePrebook = async () => {
      setPaymentLoading(true);
      setPaymentError(null);
      setPrebookData(null);

      try {
        console.log('[PaymentForm] Starting prebook for hash:', rateHash);
        const prebookResponse = await prebook({ hash: rateHash, roomOccupancy: guests });
        setPrebookData(prebookResponse);
        console.log('[PaymentForm] Prebook successful');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load booking details';
        console.error('[PaymentForm] Prebook error:', err);
        setPaymentError(errorMessage);
      } finally {
        setPaymentLoading(false);
      }
    };

    initializePrebook();
  }, [rateHash, guests, prebook]);

  const handleInputChange = (field: keyof CustomerDetails) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomerDetails(prev => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const handleDetailsLock = () => {
    setIsDetailsLocked(true);
  };

  const handleDetailsEdit = () => {
    setIsDetailsLocked(false);
    // Increment reset trigger to clear payment state in CheckoutForm
    setResetTrigger(prev => prev + 1);
  };

  return (
    <Box
      sx={{
        maxWidth: 1200,
        mx: 'auto',
        my: { xs: 8, md: 10 },
        px: { xs: 2, md: 3 },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: { xs: 2, md: 3 },
          alignItems: 'flex-start',
        }}
      >
        {/* Right Column: Hotel Information & Booking Summary (Mobile First) */}
        <Box sx={{ flex: { md: '1 1 42%' }, width: '100%', order: { xs: 1, md: 2 } }}>
          {/* Hotel Information */}
          {hotelError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {hotelError}
            </Alert>
          )}

          {hotelLoading ? (
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, md: 3 },
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                backgroundColor: 'white',
              }}
            >
              <Skeleton variant="text" width="40%" height={20} sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Skeleton variant="rectangular" width={120} height={120} sx={{ borderRadius: 2 }} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width="80%" height={24} sx={{ mb: 1 }} />
                  <Skeleton variant="text" width="60%" height={20} sx={{ mb: 1 }} />
                  <Skeleton variant="text" width="90%" height={20} />
                </Box>
              </Box>
            </Paper>
          ) : hotelData ? (
            <HotelInfoSummary
              hotel={{
                name: hotelData.name || '',
                address: hotelData.address,
                starRating: hotelData.starRating,
                image: hotelData.images[0] || '',
              }}
            />
          ) : null}

          {/* Booking Summary */}
          {prebookData ? (
            <BookingSummary prebookData={prebookData} />
          ) : paymentLoading ? (
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, md: 3 },
                mt: 3,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                backgroundColor: '#fafbfc',
              }}
            >
              <Skeleton variant="text" width="40%" height={20} sx={{ mb: 2 }} />
              <Skeleton variant="text" width="100%" height={20} sx={{ mb: 1 }} />
              <Skeleton variant="text" width="100%" height={20} sx={{ mb: 1 }} />
              <Skeleton variant="text" width="60%" height={24} />
            </Paper>
          ) : null}
        </Box>

        {/* Left Column: Customer Details & Payment (Mobile Second) */}
        <Box sx={{ flex: { md: '1 1 58%' }, width: '100%', order: { xs: 2, md: 1 } }}>
          <CustomerDetailsForm
            customerDetails={customerDetails}
            onInputChange={handleInputChange}
            locked={isDetailsLocked}
            onEdit={handleDetailsEdit}
          />

          {/* Payment Section */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 3 },
              mt: 3,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'white',
            }}
          >
            <Typography
              variant="h6"
              sx={{
                mb: 2.5,
                fontSize: '1.125rem',
                fontWeight: 600,
                color: 'text.primary',
              }}
            >
              Payment
            </Typography>

            {paymentError && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {paymentError}
              </Alert>
            )}

            {paymentLoading ? (
              <Box>
                <Skeleton variant="rectangular" height={40} sx={{ mb: 2, borderRadius: 1 }} />
                <Skeleton variant="rectangular" height={40} sx={{ mb: 2, borderRadius: 1 }} />
                <Skeleton variant="rectangular" height={40} sx={{ mb: 2, borderRadius: 1 }} />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 3 }}>
                  <CircularProgress size={16} />
                  <Typography variant="body2" color="text.secondary">
                    Preparing your booking... This may take up to 20 seconds
                  </Typography>
                </Box>
              </Box>
            ) : prebookData ? (
              <CheckoutForm
                customerDetails={customerDetails}
                prebookData={prebookData}
                checkIn={checkIn}
                checkOut={checkOut}
                createBooking={createBooking}
                onPaymentSuccess={onSuccess}
                onDetailsLock={handleDetailsLock}
                isDetailsLocked={isDetailsLocked}
                resetTrigger={resetTrigger}
              />
            ) : null}
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};
