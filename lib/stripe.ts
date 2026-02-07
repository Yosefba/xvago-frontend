import { loadStripe, type Stripe } from '@stripe/stripe-js'

const stripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ''

/**
 * Lazy Stripe loader - only loads Stripe SDK when first accessed
 * This defers the network request until the payment form actually renders,
 * rather than when the module/chunk is evaluated.
 */
let stripeInstance: Promise<Stripe | null> | null = null

export function getStripe(): Promise<Stripe | null> {
  if (!stripeInstance) {
    stripeInstance = stripeKey ? loadStripe(stripeKey) : Promise.resolve(null)
  }
  return stripeInstance
}
