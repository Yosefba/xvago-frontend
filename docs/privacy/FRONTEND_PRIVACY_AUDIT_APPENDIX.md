# Frontend Privacy Audit Appendix

**Audit date:** February 15, 2026  
**Scope:** Frontend repository only (`app/`, `components/`, `hooks/`, `lib/`, `contexts/`)  
**Method:** static code review of implemented frontend behavior

## 1. Cookies and Browser Storage (Evidence)
### Cookies
- `sidebar_state`
  - Purpose: persists sidebar open/collapsed UI state
  - Evidence: `components/ui/sidebar.tsx`
  - Behavior: client-side `document.cookie` with `path=/` and `max-age=604800` (7 days)

### `localStorage`
- `hotel_recent_searches`
  - Purpose: stores recent search entries for search UX
  - Evidence: `components/HotelSearchBox/useHotelSearch.tsx`
  - Stored fields: destination/hotel identifiers, display name, type, timestamp, and related destination/hotel metadata
  - User control in UI: clear recent searches action
  - UI evidence: `components/SearchWidget/SearchPreviewWidget.tsx`, `components/SearchWidget/FullScreenSearchDialog.tsx`

### `sessionStorage`
- `hotel-list-scroll-{scrollKey}`
  - Purpose: stores hotel-list scroll restoration state
  - Evidence: `components/HotelsList/VirtualHotelList.tsx`
  - Stored values: scroll offset and virtualizer measurement cache

## 2. Analytics SDKs, Pixels, and Error Tracking
Static scan of frontend code found no explicit integration of common product analytics, marketing pixels, or frontend error-tracking SDKs.

Not detected in current code snapshot:
- GA/gtag/Google Tag Manager
- Segment, Mixpanel, PostHog, Amplitude
- Hotjar, Microsoft Clarity
- Meta Pixel
- Sentry, Datadog RUM, LogRocket

## 3. Consent Banner Behavior and Categories
- No cookie consent banner component detected.
- No consent category model or persistence logic detected (for example, necessary/analytics/marketing preferences).

## 4. Marketing/Tracking Behavior
- No dedicated ad-tech or remarketing script integration detected in frontend code.
- Current frontend integrations appear product-functional (auth, payments, maps, backend API calls).

## 5. Browser/Device Permissions Used
- Microphone permission is requested for voice recording via `navigator.mediaDevices.getUserMedia`.
  - Evidence: `hooks/useVoiceRecorder.ts`
- Clipboard write is used when users copy chat text (`navigator.clipboard.writeText`, with fallback).
  - Evidence: `components/ChatInterface/MessageList.tsx`
- No direct geolocation permission request detected (`navigator.geolocation` not found in frontend code).

## 6. Third-Party Frontend Data Transfer
- Stripe browser SDK/components are used for payment collection and confirmation.
  - Evidence: `lib/stripe.ts`, `components/PaymentForm/components/CheckoutForm.tsx`, `components/PaymentForm/components/StripePaymentForm.tsx`, `components/PaymentForm/components/ExpressCheckout.tsx`
- Google OAuth browser flow is used for sign-in.
  - Evidence: `components/AuthForm/AuthModalContainer.tsx`, `components/AuthForm/steps/EmailStep.tsx`, `components/AuthForm/AuthFormContent.tsx`
- Mapbox map rendering requests are made in the browser.
  - Evidence: `components/HotelPage/MapSection.tsx`, `app/[locale]/(main)/hotels/[hotelId]/layout.tsx`
- Frontend API requests include cookies (`credentials: 'include'`).
  - Evidence: `lib/api/client.ts`, `lib/api/chat.ts`

## 7. User-Facing Privacy Controls in UI
Implemented:
- Profile updates (first name, last name, phone)
  - Evidence: `components/Profile/UserSettingsDialog.tsx`, `components/Profile/ProfileTab.tsx`, `lib/api/auth.ts`, `contexts/authContext.tsx`
- Logout control
  - Evidence: `components/Sidebar/UserMenu.tsx`, `contexts/authContext.tsx`, `lib/api/auth.ts`
- Clear recent searches control
  - Evidence: `components/SearchWidget/SearchPreviewWidget.tsx`, `components/SearchWidget/FullScreenSearchDialog.tsx`, `components/HotelSearchBox/useHotelSearch.tsx`

Not detected in current frontend UI:
- Dedicated self-service UI for backend rights intake endpoints:
  - `POST /api/privacy/request-access`
  - `POST /api/privacy/request-deletion`
- Dedicated self-service UI for account deletion endpoint:
  - `DELETE /api/auth/account`
- Cookie preference management UI

## 8. Assumptions and Limitations
- This appendix reflects static code-level behavior in the audited frontend snapshot only.
- Infrastructure/runtime behavior outside this repository (for example CDN/WAF logs, externally injected scripts) is out of scope.
