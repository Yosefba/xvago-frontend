import { loadStripe, Stripe } from '@stripe/stripe-js';

const stripeKey =
  import.meta.env.VITE_REACT_APP_STRIPE_PUBLISHABLE_KEY ??
  // When the key is missing we still return a Promise that resolves to `null`
  // – Stripe Elements will gracefully render nothing.
  '';

export const stripePromise: Promise<Stripe | null> = stripeKey
  ? loadStripe(stripeKey)
  : Promise.resolve(null);