import { memo, useMemo, useState, useEffect } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { Box, Typography, Alert, Paper, Skeleton, Fade } from '@mui/material';
import { StripeElementsOptions } from '@stripe/stripe-js';
import { stripePromise } from '../../lib/stripe';
import { PaymentForm } from '../PaymentForm';
import { ErrorBoundary } from 'react-error-boundary';

export interface PaymentFormWrapperProps {
  clientSecret: string;
  onBack: () => void;
  onSuccess: () => void;
  bookingRef: string | null;
}

/**
 * ErrorFallback component for payment initialization errors
 */
function PaymentErrorFallback({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) {
  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3, md: 4 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px',
      }}
    >
      <Alert
        severity="error"
        sx={{
          maxWidth: 600,
          width: '100%',
          borderRadius: 2,
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
        }}
      >
        <Typography variant="h6" gutterBottom>
          Payment Initialization Failed
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {error.message || 'An unexpected error occurred while initializing the payment system.'}
        </Typography>
        <Typography variant="caption" color="text.disabled">
          Please try refreshing the page or contact support if the issue persists.
        </Typography>
      </Alert>
    </Box>
  );
}

/**
 * LoadingSkeleton component for better loading UX
 */
function PaymentLoadingSkeleton() {
  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3, md: 4 },
        maxWidth: 640,
        mx: 'auto',
      }}
    >
      <Skeleton variant="text" width="60%" height={40} sx={{ mb: 2 }} />
      <Skeleton variant="text" width="40%" height={24} sx={{ mb: 4 }} />

      {/* Customer info fields */}
      <Box sx={{ display: 'grid', gap: 2, mb: 3 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} variant="rectangular" height={56} sx={{ borderRadius: 1.5 }} />
        ))}
      </Box>

      {/* Payment element */}
      <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2, mb: 3 }} />

      {/* Buttons */}
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Skeleton variant="rectangular" width={100} height={42} sx={{ borderRadius: 1.5 }} />
        <Skeleton variant="rectangular" width={150} height={42} sx={{ borderRadius: 1.5 }} />
      </Box>
    </Box>
  );
}

/**
 * PaymentFormWrapper initializes the Stripe Elements provider and renders
 * the payment form with comprehensive error handling and loading states.
 *
 * Features:
 * - Error boundary for graceful error handling
 * - Loading skeleton for better UX
 * - Memoized Stripe configuration
 * - Responsive design
 * - Theme integration with custom appearance
 * - Secure payment processing
 */
export const PaymentFormWrapper = memo(function PaymentFormWrapper({
  clientSecret,
  onBack,
  onSuccess,
  bookingRef,
}: PaymentFormWrapperProps) {
  const [isStripeReady, setIsStripeReady] = useState(false);
  const [stripeError, setStripeError] = useState<string | null>(null);

  // Validate client secret format
  useEffect(() => {
    if (!clientSecret) {
      setStripeError('Missing payment session identifier');
      return;
    }

    // Basic validation of client secret format (should start with pi_ or seti_)
    if (!clientSecret.match(/^(pi_|seti_)/)) {
      setStripeError('Invalid payment session format');
      return;
    }

    // Validate Stripe is loaded
    stripePromise
      .then((stripe) => {
        if (!stripe) {
          setStripeError('Payment provider could not be initialized');
          return;
        }
        setIsStripeReady(true);
      })
      .catch((error) => {
        console.error('Stripe initialization error:', error);
        setStripeError('Failed to load payment provider');
      });
  }, [clientSecret]);

  // Memoized Stripe Elements configuration with enhanced appearance
  const stripeOptions: StripeElementsOptions = useMemo(
    () => ({
      clientSecret,
      appearance: {
        theme: 'flat',
        variables: {
          colorPrimary: '#3890fc',
          colorBackground: '#ffffff',
          colorText: '#333333',
          colorDanger: '#df1b41',
          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
          spacingUnit: '4px',
          borderRadius: '12px',
          fontSizeBase: '16px',
          fontWeightNormal: '400',
          fontWeightMedium: '500',
          fontWeightBold: '600',
        },
        rules: {
          '.Tab': {
            border: '1px solid #e0e0e0',
            boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
            transition: 'all 0.2s ease',
          },
          '.Tab:hover': {
            boxShadow: '0 4px 12px rgba(56, 144, 252, 0.15)',
            borderColor: '#3890fc',
          },
          '.Tab--selected': {
            borderColor: '#3890fc',
            boxShadow: '0 4px 12px rgba(56, 144, 252, 0.2)',
          },
          '.Input': {
            padding: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
            transition: 'all 0.2s ease',
          },
          '.Input:hover': {
            boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
          },
          '.Input:focus': {
            boxShadow: '0 4px 12px rgba(56, 144, 252, 0.2)',
            borderColor: '#3890fc',
          },
          '.Label': {
            fontWeight: '500',
            fontSize: '14px',
            marginBottom: '8px',
          },
        },
      },
      loader: 'auto',
    }),
    [clientSecret]
  );

  // Error state - missing or invalid client secret
  if (stripeError) {
    return (
      <Fade in timeout={300}>
        <Box
          sx={{
            p: { xs: 2, sm: 3, md: 4 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '400px',
          }}
        >
          <Alert
            severity="error"
            sx={{
              maxWidth: 600,
              width: '100%',
              borderRadius: 2,
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            }}
          >
            <Typography variant="h6" gutterBottom>
              Payment Session Error
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {stripeError}. Please go back and try again.
            </Typography>
          </Alert>
        </Box>
      </Fade>
    );
  }

  // Loading state - Stripe not yet initialized
  if (!isStripeReady) {
    return <PaymentLoadingSkeleton />;
  }

  // Main payment form with error boundary
  return (
    <ErrorBoundary FallbackComponent={PaymentErrorFallback} onReset={onBack}>
      <Fade in timeout={400}>
        <Box
          sx={{
            p: { xs: 2, sm: 3, md: 4 },
            maxWidth: 640,
            mx: 'auto',
            pb: { xs: 4, sm: 6 },
          }}
        >
          {/* Header Section */}
          <Box sx={{ mb: 4 }}>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 600,
                color: 'text.primary',
                mb: 1,
                letterSpacing: '-0.01em',
              }}
            >
              Complete Your Booking
            </Typography>

            {bookingRef && (
              <Paper
                elevation={0}
                sx={{
                  mt: 2,
                  p: 2,
                  backgroundColor: 'primary.light',
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: 'primary.main',
                  display: 'inline-block',
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    fontWeight: 500,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    display: 'block',
                    mb: 0.5,
                  }}
                >
                  Booking Reference
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    color: 'primary.dark',
                    fontWeight: 700,
                    fontFamily: 'monospace',
                    letterSpacing: '0.02em',
                  }}
                >
                  {bookingRef}
                </Typography>
              </Paper>
            )}

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 2, lineHeight: 1.6 }}
            >
              Please fill in your details and payment information to finalize your reservation.
              Your payment is secured and encrypted.
            </Typography>
          </Box>

          {/* Stripe Elements Provider */}
          <Elements stripe={stripePromise} options={stripeOptions}>
            <PaymentForm onSuccess={onSuccess} onBack={onBack} bookingRef={bookingRef} />
          </Elements>
        </Box>
      </Fade>
    </ErrorBoundary>
  );
});
