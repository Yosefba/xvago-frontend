# Xvago Backend Privacy Audit Dossier

## Scope
- Audit target: Backend only
- Regulatory framing: GDPR + US baseline
- Controller: Xvago entity TBD
- Privacy request channel: privacy@xvago.com (support fallback: support@xvago.com)
- Children: no explicit age statement in privacy policy (handled in Terms/policy stack)

## 1) Backend Personal Data Inventory (Field-Level)
| Category | Data Elements | Source | Storage | Primary Purpose |
|---|---|---|---|---|
| Account identity | `email`, `passwordHash`, `firstName`, `lastName`, `phone`, `googleId`, `locale` | Auth forms / Google OAuth | PostgreSQL `users` | Account creation/login/profile |
| Auth/session artifacts | `auth_token` cookie (JWT), `connect.sid`, `google_oauth_state` | Server-set cookies | Browser cookie + server session middleware | Authentication/session continuity + OAuth CSRF protection |
| OTP verification | Email + OTP code + attempts + timestamps | `/api/auth/otp/*` | Redis (`otp:*`) | Sign-in verification and abuse control |
| Booking identity/contact | Holder first/last name, email, phone | `/api/hotels/create-booking` | PostgreSQL `bookings` | Booking creation, confirmations, support |
| Booking stay details | Check-in/out, room/guest details (incl. child ages), hotel data, cancellation policy | Booking flow + RateHawk | PostgreSQL `bookings` | Booking fulfillment and customer service |
| Payment linkage | Stripe payment intent id, payment track, capture/refund status | Stripe webhook + booking flow | PostgreSQL `bookings`, Stripe | Payment authorization/capture/refund |
| Supplier metadata | `userIp`, supplier order/item ids, errors, prebook snapshot | Booking flow + RateHawk | PostgreSQL `bookings.supplierMetadata` | Supplier booking execution and traceability |
| Voucher docs | Voucher PDF key/url and generated timestamp | RateHawk + worker | Cloudflare R2 + PostgreSQL refs | Booking documentation delivery |
| Chat content (auth users) | user/assistant/tool messages, metadata, status flags | Chat/voice endpoints | PostgreSQL `chats` + `messages` | AI assistant functionality |
| Chat content (guests) | chat history + metadata | Guest chat endpoints | Redis (`guest:chat:*`) | Ephemeral guest AI functionality |
| Voice input | Audio upload buffer (WAV/MP3) and transcription text | Voice stream endpoint | In-memory processing + persisted transcription as chat message | Voice-to-chat interactions |
| Preferences | Favorited hotel IDs + timestamps | Favorites endpoints | PostgreSQL `favorite_hotels` | Saved hotel preferences |
| Search/cache metadata | destination, dates, filters, status/progress/results | Hotel search endpoints | Redis (`search:*`) | Async search orchestration and pagination |
| Telemetry/logging | request/response metadata, service events, errors | pino/pino-http | stdout or Grafana Loki | Monitoring, reliability, security investigations |

## 2) Data Sharing / Subprocessor Disclosure Matrix
| Processor | Data Shared | Trigger | Purpose |
|---|---|---|---|
| Stripe | payment metadata, booking reference, payment status | Booking payment flow + webhooks | Payments, capture/refund management |
| RateHawk / ETG (worldota) | booking/stay details, guest names, contact details, user IP, supplier booking references | Hotel search/prebook/booking/cancel/voucher endpoints/workers | Hotel inventory and booking fulfillment |
| OpenRouter (+ model providers) | chat prompts/history/tool outputs; voice audio/transcription payloads | Chat and voice AI endpoints | AI generation + transcription |
| Google OAuth | ID token identity claims (`sub`, email, profile names) | Google login flow | Authentication |
| Azure Communication Services | recipient email, OTP code, booking email content + voucher attachment | OTP and booking confirmation mailers | Transactional email delivery |
| Cloudflare R2 | voucher PDFs and destination/media objects | Voucher and image workers/services | Object storage |
| Pixabay | destination image query terms and image fetches | Destination image enrichment | Destination imagery |
| Stadia Maps | destination text for geocoding | Destination search/geocode | Coordinates resolution |
| Grafana Loki (optional) | operational logs (with redaction) | Non-local logging mode | Centralized observability |

## 3) Retention Schedule (Current + Policy Target)
| Data Type | Current Backend Behavior | Policy Target |
|---|---|---|
| OTP code | Redis TTL 5 min | 5 min |
| OTP rate-limit key | Redis TTL 1 min | 1 min |
| Guest chat | Redis TTL 1 hour | 1 hour |
| Search status/results cache | Redis TTL ~30 min | 30 min |
| JWT/auth cookie | 7 days | 7 days |
| Session cookie | 7 days | 7 days |
| BullMQ job metadata | mostly 24h completed, up to 7 days failed | 24h completed / 7 days failed (unless incident retention needed) |
| Users/chats/messages/favorites | retained until deletion | Define lifecycle + deletion request fulfillment |
| Bookings and payment-related records | retained in DB; linked to user unless account deletion unlinks `userId` | Retain per legal/accounting obligations; minimize user linkage where possible |
| R2 vouchers/assets | retained until explicit deletion | defined lifecycle policy by object class |
| Loki logs | external retention depends on Loki config | explicit environment-level retention policy required |

## 4) User Rights Operations Matrix
| Right | Backend Capability | Operational Handling |
|---|---|---|
| Access | New intake endpoint: `POST /api/privacy/request-access` | Manual fulfillment via privacy/support process |
| Deletion | New intake endpoint: `POST /api/privacy/request-deletion`; account endpoint `DELETE /api/auth/account` | Manual legal review + execution workflow |
| Correction | Profile update endpoint exists (`PUT /api/auth/profile`) | Self-service for basic profile fields + support for edge cases |
| Portability | No dedicated export endpoint | Manual fulfillment (support/privacy workflow) |
| Objection/restriction | No dedicated API endpoint | Manual fulfillment (support/privacy workflow) |

## 5) Security / Privacy Risk Register (Code-Backed)
| Severity | Finding | Status |
|---|---|---|
| High | Cross-user chat access risk due to missing ownership checks on multiple chat operations | Mitigated: ownership/session checks added in `ChatController` with `ChatService.isChatOwnedByUser` |
| High | Chat messages pagination endpoint could be accessed without authorization logic | Mitigated: route now uses optional auth + ownership/session enforcement |
| High | OAuth state cookie verification mismatch (`signedCookies` without signed cookie setup) | Mitigated: cookie parser now has secret; state cookie set/cleared as signed |
| High | Booking processing worker sent hardcoded contact details to supplier | Mitigated: now uses `booking.email` and `booking.phone` |
| Medium | Session config contained hardcoded Mongo URI and `saveUninitialized: true` | Mitigated: hardcoded URI removed and `saveUninitialized` set to `false` |
| Medium | Ops/admin endpoints were unauthenticated | Mitigated: `opsGuard` + optional auth path added to ops routes |
| Medium | PII could appear in logs without explicit redaction | Mitigated: logger redaction paths added |
| Medium | No backend privacy intake routes | Mitigated: `/api/privacy/request-access` and `/api/privacy/request-deletion` added |
| Residual | No role model for admin authorization | Open: currently guarded by `x-ops-key` or allowlisted user IDs via env |

## 6) Implemented Backend Interface Changes
- `POST /api/privacy/request-access`
- `POST /api/privacy/request-deletion`
- `DELETE /api/auth/account`
- Chat access hardening for:
  - `/api/chats/:chatId/messages`
  - `/api/chats/:chatId/message/stream`
  - `/api/chats/:chatId/message/voice/stream`
  - `/api/chats/:chatId/stream/cancel`
  - `/api/chats/:chatId/history`
  - `/api/chats/:chatId/messages`
  - `/api/chats/:chatId/finish`
  - `/api/chats/:chatId/pin`
  - `/api/chats/:chatId/rename`
  - `/api/chats/:chatId`
- Ops route hardening:
  - `DELETE /api/destinations/popular/cache`
  - `GET /api/seo/sitemaps/status`
  - `POST /api/seo/sitemaps/generate`

## 7) Audit Validation Scenarios
1. Cross-user chat ID access should return `403` on all protected chat operations.
2. Guest chat access should only work when `chatId === sessionId`.
3. Ops endpoints should reject without `x-ops-key` (or allowlisted admin user id).
4. OAuth callback should accept only matching signed state cookie.
5. Booking processing should send real booking contact details to supplier.
6. Privacy intake endpoints should return ticket IDs and accepted status.
7. Account deletion should unlink bookings (`userId -> null`) and remove user/favorites.
8. Logs should mask configured sensitive fields.

## 8) Assumptions And Defaults
- Legal entity name remains a placeholder until legal sign-off.
- Privacy inbox defaults to `privacy@xvago.com` with support fallback.
- Frontend disclosures (cookies/client analytics) are out of backend scope.
- International transfer language to be finalized with legal based on infrastructure location and DPAs.
