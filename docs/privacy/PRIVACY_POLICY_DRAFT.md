# Privacy Policy

**Last updated:** February 15, 2026  
**Status:** Draft for legal review

## 1. Who We Are
Xvago provides travel search, booking, and AI assistant features.

For this draft, the data controller is listed as **Xvago entity TBD**. This is a placeholder until legal entity details are finalized.

## 2. Scope of This Policy
This Privacy Policy explains how we collect, use, share, store, and protect personal data when you use Xvago services, including:
- Website and app features
- Account and authentication flows
- Hotel search, booking, and payment flows
- Chat and voice AI features
- Privacy and support channels

## 3. Data We Collect
### Account and authentication data
We collect account and sign-in data such as:
- Email address
- First and last name
- Phone number (if provided)
- Authentication identifiers (for example, Google account identifier)
- Locale/language preference
- Session and authentication artifacts, including server-set auth/session cookies

### Booking and payment data
When you search or book, we process data such as:
- Booking holder and traveler details (name, contact details, room/guest details, including child ages where provided)
- Stay details (hotel, room/rate, check-in/check-out, cancellation terms)
- Booking references and supplier fulfillment metadata
- Payment-linked records (for example payment intent ID, payment status, capture/refund status)

Payment card entry is handled by Stripe-hosted payment components in the browser. Xvago receives payment status and related payment/booking identifiers, not full raw card data.

### Chat and voice AI data
If you use chat or voice features, we process:
- User, assistant, and tool messages
- Voice recordings sent for transcription/chat
- Transcription text
- Chat/session metadata (for example timestamps and status)

### Technical and usage data
We process technical and operational data, including:
- IP-linked security and abuse-prevention signals
- Request and service metadata for reliability and security
- Feature state needed to operate product functionality (for example search/session state)

### Cookies, client storage, and tracking technologies
Current implementation includes:
- Essential auth/session/OAuth cookies set by backend services
- A UI preference cookie: `sidebar_state`
- Browser local storage key: `hotel_recent_searches`
- Browser session storage key pattern: `hotel-list-scroll-{scrollKey}`

Current frontend audit status:
- No dedicated advertising pixels detected
- No standalone product analytics SDK detected
- No cookie consent banner/category UI currently implemented

## 4. How We Use Data
We use personal data to:
- Create and manage accounts and authentication sessions
- Secure the service and prevent abuse/fraud
- Run hotel search, booking, cancellation, and voucher workflows
- Process payments and refunds through payment providers
- Provide AI chat and voice functionality
- Provide customer support and operational support
- Monitor, debug, and secure service operations
- Receive and process privacy/legal requests

## 5. Legal Bases (GDPR)
Where GDPR applies, we rely on one or more of the following legal bases:
- **Contract:** to provide requested services (account access, booking, payment, support)
- **Legitimate interests:** to secure and operate the platform, prevent abuse, and maintain reliability
- **Legal obligation:** to keep records and respond to legal/regulatory duties
- **Consent:** where required for optional processing

## 6. How We Share Data (Processors/Subprocessors)
We share personal data with service providers only as needed to operate the service:
- **Stripe** (payments and payment events)
- **RateHawk / ETG (worldota)** (hotel availability, prebook, booking, cancellation, vouchers)
- **OpenRouter and model providers** (AI chat/voice generation and transcription)
- **Google OAuth** (social login identity verification)
- **Azure Communication Services** (transactional emails such as OTP and booking emails)
- **Cloudflare R2** (object storage, including voucher files/assets)
- **Pixabay** (destination image enrichment)
- **Stadia Maps** (destination geocoding)
- **Mapbox** (frontend map rendering requests)
- **Grafana Loki** (operational logging, if enabled)

## 7. International Transfers
Our service providers may process data in multiple countries.

Final transfer-mechanism wording is a legal placeholder and must be finalized before publication. The final version should identify the legal safeguards used for cross-border transfers (for example, contractual safeguards where applicable).

## 8. Data Retention
We apply data-type retention rules. Current technical behavior includes:
- OTP code: about 5 minutes
- OTP rate-limit key: about 1 minute
- Guest chat cache: about 1 hour
- Search cache: about 30 minutes
- Auth/session cookies: about 7 days
- Job metadata: generally short operational retention (for example 24 hours for completed jobs and up to 7 days for failed jobs)

Core account/chat/favorites records are retained until deletion workflows apply, subject to legal and operational requirements.

Booking and payment-related records may be retained for legal, accounting, tax, dispute, or fraud-prevention reasons.

Some final retention durations are placeholders pending legal/operations sign-off.

## 9. User Rights and How to Exercise Them
Depending on your location, you may have rights to access, delete, correct, and receive a copy of your personal data, and to object to or restrict certain processing.

For users in the United States, additional state privacy rights may apply depending on your state of residence (for example, California and other applicable state privacy laws). These rights can include rights to know/access, delete, correct, and data portability, and to appeal a denied request where required by law.

You can submit requests through:
- `POST /api/privacy/request-access`
- `POST /api/privacy/request-deletion`

You can also contact:
- `privacy@xvago.com`
- Fallback: `support@xvago.com`

Current operational status: rights requests are processed through a **manual** identity-verification and fulfillment workflow.

## 10. Account Deletion Behavior
Xvago supports account deletion through:
- `DELETE /api/auth/account`

After account deletion processing, some records may still be retained when required by law or needed for accounting, tax, dispute resolution, fraud prevention, or similar legal obligations.

This includes booking and payment-related records where retention is legally required.

## 11. Security Measures
We apply technical and organizational controls, including:
- Chat ownership enforcement for protected chat operations
- Protection of operational/admin routes
- Signed OAuth state cookie handling
- Session hardening (`saveUninitialized=false`)
- Sensitive-field redaction in logs
- Ongoing monitoring and incident response practices

No method of transmission or storage is fully secure, but we use risk-based controls to protect personal data.

## 12. Children’s Privacy
Xvago services are not designed specifically for children.

Per current policy decision, this Privacy Policy does **not** set an explicit age threshold. Final child-related legal positioning is handled in the broader policy stack.

## 13. Changes to This Policy
We may update this Privacy Policy from time to time. We will post the updated version with a revised "Last updated" date.

If changes are material, we may provide additional notice in the service.

## 14. Contact Information
For privacy and data protection requests:
- `privacy@xvago.com`
- `support@xvago.com` (fallback)

Legal entity name and mailing address are currently placeholders: **Xvago entity TBD**.
