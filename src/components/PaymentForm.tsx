import { Button } from '@mui/material';
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { useState } from 'react';

export const PaymentForm: React.FC<{
  onBack: () => void;
  onSuccess: () => void;
}> = ({ onBack, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();

  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/payment-complete`,
      },
      redirect: 'if_required' // This prevents automatic redirects for card payments
    });

    if (error) {
      if (error.type === "card_error" || error.type === "validation_error") {
        setMessage(error.message || "Payment failed");
      } else {
        setMessage("An unexpected error occurred.");
      }
    } else {
      // Payment succeeded
      onSuccess();
    }

    setIsLoading(false);
  };

  const paymentElementOptions = {
    layout: "tabs" as const
  };

  return (
    <form id="payment-form" onSubmit={handleSubmit}>
      <PaymentElement id="payment-element" options={paymentElementOptions} />
      
      <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
        <Button onClick={onBack} disabled={isLoading}>
          Back
        </Button>
        <Button 
          type="submit" 
          disabled={isLoading || !stripe || !elements}
          variant="contained"
        >
          <span id="button-text">
            {isLoading ? "Processing..." : "Pay now"}
          </span>
        </Button>
      </div>
      
      {/* Show any error or success messages */}
      {message && (
        <div id="payment-message" style={{ 
          color: message.includes('error') ? 'red' : 'green',
          marginTop: '10px'
        }}>
          {message}
        </div>
      )}
    </form>
  );
};