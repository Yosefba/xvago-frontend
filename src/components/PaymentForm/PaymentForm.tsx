import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Typography,
  Paper,
  Skeleton,
  Alert,
  Button,
  CircularProgress,
} from '@mui/material';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe, StripeElementsOptions } from '@stripe/stripe-js';
import { PrebookResponse } from '../../types/general';
import { BookingResponse } from '../../types/booking-api';

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_REACT_APP_STRIPE_PUBLISHABLE_KEY);

interface CustomerDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

interface PaymentFormProps {
  rateHash: string;
  onBack: () => void;
  onSuccess: () => void;
  prebook: (input: { hash: string }) => Promise<PrebookResponse>;
  createBooking: (prebookId: string) => Promise<BookingResponse>;
}

interface CheckoutFormProps {
  customerDetails: CustomerDetails;
  prebookData: PrebookResponse | null;
  onPaymentSuccess: () => void;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({
  customerDetails,
  prebookData,
  onPaymentSuccess,
}) => {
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
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/booking-success`,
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
        onPaymentSuccess();
      }
    } catch (err) {
      setPaymentError('An unexpected error occurred');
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

  const [prebookData, setPrebookData] = useState<PrebookResponse | null>(null);
  const [clientSecret, setClientSecret] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch prebook and create booking when rateHash changes
  useEffect(() => {
    const initializeBooking = async () => {
      setLoading(true);
      setError(null);
      setPrebookData(null);
      setClientSecret('');

      try {
        console.log('[PaymentForm] Starting prebook for hash:', rateHash);
        const prebookResponse = await prebook({ hash: rateHash });
        setPrebookData(prebookResponse);

        console.log('[PaymentForm] Creating booking with prebookId:', prebookResponse.prebookId);
        const bookingResponse = await createBooking(prebookResponse.prebookId);
        setClientSecret(bookingResponse.clientSecret);

        console.log('[PaymentForm] Booking initialized successfully');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to initialize booking';
        console.error('[PaymentForm] Error:', err);
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    initializeBooking();
  }, [rateHash, prebook, createBooking]);

  const handleInputChange = (field: keyof CustomerDetails) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setCustomerDetails(prev => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const isFormValid =
    customerDetails.firstName &&
    customerDetails.lastName &&
    customerDetails.email &&
    customerDetails.phone;

  const stripeOptions: StripeElementsOptions = {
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
  };

  return (
    <Box
      sx={{
        maxWidth: 600,
        mx: 'auto',
        py: { xs: 3, md: 4 },
        px: { xs: 2, md: 3 },
      }}
    >
      {/* Customer Details Section */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          mb: 3,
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
          Your Details
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
            <TextField
              label="First Name"
              value={customerDetails.firstName}
              onChange={handleInputChange('firstName')}
              fullWidth
              required
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 1.5,
                },
              }}
            />
            <TextField
              label="Last Name"
              value={customerDetails.lastName}
              onChange={handleInputChange('lastName')}
              fullWidth
              required
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 1.5,
                },
              }}
            />
          </Box>

          <TextField
            label="Email"
            type="email"
            value={customerDetails.email}
            onChange={handleInputChange('email')}
            fullWidth
            required
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 1.5,
              },
            }}
          />

          <TextField
            label="Phone"
            type="tel"
            value={customerDetails.phone}
            onChange={handleInputChange('phone')}
            fullWidth
            required
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 1.5,
              },
            }}
          />
        </Box>
      </Paper>

      {/* Payment Section */}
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

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {loading ? (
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
        ) : clientSecret && isFormValid ? (
          <Elements stripe={stripePromise} options={stripeOptions}>
            <CheckoutForm
              customerDetails={customerDetails}
              prebookData={prebookData}
              onPaymentSuccess={onSuccess}
            />
          </Elements>
        ) : !isFormValid ? (
          <Alert severity="info">Please fill in all your details above to continue</Alert>
        ) : null}
      </Paper>

      {/* Booking Summary (if prebookData is available) */}
      {prebookData && (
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
          <Typography
            variant="subtitle2"
            sx={{
              mb: 1.5,
              fontSize: '0.875rem',
              fontWeight: 600,
              color: 'text.secondary',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Booking Summary
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Room
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {prebookData.rate.roomName}
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" color="text.secondary">
                Meal Plan
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {prebookData.rate.meal}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                pt: 1.5,
                mt: 1.5,
                borderTop: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="body1" fontWeight={600}>
                Total
              </Typography>
              <Typography variant="body1" fontWeight={600} color="primary">
                {prebookData.rate.currency} {prebookData.rate.amount}
              </Typography>
            </Box>

            {prebookData.cancellation.freeCancellationBefore && (
              <Alert severity="success" sx={{ mt: 2 }}>
                Free cancellation until{' '}
                {new Date(prebookData.cancellation.freeCancellationBefore).toLocaleDateString()}
              </Alert>
            )}
          </Box>
        </Paper>
      )}
    </Box>
  );
};
