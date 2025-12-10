import MinimalProviders from './MinimalProviders';

/**
 * Layout for booking confirmation routes
 * Uses MinimalProviders to keep the bundle size small
 * (only QueryClient and Theme, ~40% lighter than full provider stack)
 */
export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return <MinimalProviders>{children}</MinimalProviders>;
}
