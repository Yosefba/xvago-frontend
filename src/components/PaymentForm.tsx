import { Button, TextField, Box, Alert, CircularProgress } from '@mui/material';
import {
  useStripe,
  useElements,
  PaymentElement,
} from '@stripe/react-stripe-js';
import { useState, ChangeEvent, FormEvent } from 'react';
import { useBooking } from './hooks/useBooking';
import { useAuth } from '../auth/authContext';

type PaymentFormProps = {
  onBack: () => void;
  onSuccess: () => void;
  bookingRef: string | null;
};

type CustomerInfo = {
  firstName: string;
  lastName: string;
  email: string;
  emailConfirm: string;
  phone: string;
};

export const PaymentForm: React.FC<PaymentFormProps> = ({
  onBack,
  onSuccess,
  bookingRef
}) => {
  // Stripe hooks
  const stripe = useStripe();
  const elements = useElements();

  // -----------------------------------------------------------------------
  // State
  // -----------------------------------------------------------------------
  const [info, setInfo] = useState<CustomerInfo>({
    firstName: '',
    lastName: '',
    email: '',
    emailConfirm: '',
    phone: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Partial<CustomerInfo>>({});
  const [globalMessage, setGlobalMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // -----------------------------------------------------------------------
  // Helpers
  // -----------------------------------------------------------------------
  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setInfo((prev) => ({ ...prev, [name]: value }));
    // Reset the specific field error as soon as the user types again
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    setGlobalMessage(null);
  };

  const validateFields = (): boolean => {
    const errors: Partial<CustomerInfo> = {};

    if (!info.firstName.trim()) errors.firstName = 'First name is required';
    if (!info.lastName.trim()) errors.lastName = 'Last name is required';
    if (!info.email.trim()) errors.email = 'E‑mail is required';
    else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email.trim())
    )
      errors.email = 'Invalid e‑mail format';

    if (!info.emailConfirm.trim())
      errors.emailConfirm = 'Please confirm your e‑mail';
    else if (info.email.trim() !== info.emailConfirm.trim())
      errors.emailConfirm = "E‑mails don't match";

    if (!info.phone.trim())
      errors.phone = 'Phone number is required';
    else if (
      // Simple international phone regex – adjust to your needs
      !/^\+?[0-9\s\-().]{7,}$/.test(info.phone.trim())
    )
      errors.phone = 'Invalid phone number';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // -----------------------------------------------------------------------
  // Submit handler
  // -----------------------------------------------------------------------
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // 1️⃣ Local validation
    if (!validateFields()) {
      setGlobalMessage('Please fix the highlighted fields.');
      return;
    }

    // 2️⃣ Ensure Stripe context is ready
    if (!stripe || !elements) {
      setGlobalMessage('Stripe has not loaded yet – try again later.');
      return;
    }

    setIsLoading(true);
    setGlobalMessage(null);

    try {
      // ---------------------------------------------------------
      // 3️⃣ Send the extra info to your own backend
      // ---------------------------------------------------------
      const response = await fetch(`${import.meta.env.VITE_REACT_APP_API_URL}/api/booking/additional-info`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Add auth headers if you need them, e.g.
          // Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          firstName: info.firstName.trim(),
          lastName: info.lastName.trim(),
          email: info.email.trim(),
          phone: info.phone.trim(),
          bookingReference: bookingRef
        }),
      });

      if (!response.ok) {
        // Grab any error message the backend provides
        const err = await response.json().catch(() => ({}));
        const msg = err.message ?? `Backend responded with ${response.status}`;
        setGlobalMessage(msg);
        return; // Abort – do **not** call Stripe
      }

      // ---------------------------------------------------------
      // 4️⃣ Backend is happy → confirm the payment with Stripe
      // ---------------------------------------------------------
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          // You can optionally pass the collected email here so the
          // receipt / customer object knows about it.
          receipt_email: info.email.trim(),
          return_url: `${window.location.origin}/payment-complete`,
        },
        redirect: 'if_required', // No automatic redirect for cards
      });

      if (error) {
        // Stripe‑specific handling
        if (error.type === 'card_error' || error.type === 'validation_error')
          setGlobalMessage(error.message ?? 'Payment failed');
        else setGlobalMessage('An unexpected Stripe error occurred.');
        return;
      }

      // ---------------------------------------------------------
      // 5️⃣ Everything succeeded → lift the state up
      // ---------------------------------------------------------
      onSuccess();
    } catch (err) {
      // Network or unexpected error
      console.error(err);
      setGlobalMessage('Something went wrong – please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const {user} = useAuth();
  console.log(user)
  // -----------------------------------------------------------------------
  // UI – MUI
  // -----------------------------------------------------------------------
  return (
    <Box
      component="form"
      id="payment-form"
      onSubmit={handleSubmit}
      sx={{ maxWidth: 480, mx: 'auto', p: 3 }}
    >
      {/* ==========================================================
          Customer infos (first/last/email/phone)
          =========================================================== */}
      <Box sx={{ display: 'grid', gap: 2, mb: 3 }}>
        <TextField
          label="First name"
          name="firstName"
          value={info.firstName}
          onChange={handleInputChange}
          error={!!fieldErrors.firstName}
          helperText={fieldErrors.firstName}
          required
        />
        <TextField
          label="Last name"
          name="lastName"
          value={info.lastName}
          onChange={handleInputChange}
          error={!!fieldErrors.lastName}
          helperText={fieldErrors.lastName}
          required
        />
        <TextField
          label="E‑mail"
          name="email"
          type="email"
          value={info.email}
          onChange={handleInputChange}
          error={!!fieldErrors.email}
          helperText={fieldErrors.email}
          required
        />
        <TextField
          label="Confirm e‑mail"
          name="emailConfirm"
          type="email"
          value={info.emailConfirm}
          onChange={handleInputChange}
          error={!!fieldErrors.emailConfirm}
          helperText={fieldErrors.emailConfirm}
          required
        />
        <TextField
          label="Phone"
          name="phone"
          type="tel"
          value={info.phone}
          onChange={handleInputChange}
          error={!!fieldErrors.phone}
          helperText={fieldErrors.phone}
          required
        />
      </Box>


      <Box sx={{ mb: 3 }}>
        <PaymentElement
          id="payment-element"
          options={{ layout: 'tabs' }}
        />
      </Box>


      {globalMessage && (
        <Alert
          severity={globalMessage.toLowerCase().includes('error') ? 'error' : 'info'}
          sx={{ mb: 2 }}
        >
          {globalMessage}
        </Alert>
      )}


      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <Button onClick={onBack} disabled={isLoading}>
          Back
        </Button>

        <Button
          type="submit"
          variant="contained"
          disabled={isLoading || !stripe || !elements}
          startIcon={isLoading && <CircularProgress size={20} color="inherit" />}
        >
          {isLoading ? 'Processing…' : 'Pay now'}
        </Button>
      </Box>
    </Box>
  );
};
