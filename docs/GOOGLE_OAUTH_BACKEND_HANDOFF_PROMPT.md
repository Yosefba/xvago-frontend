# Backend Prompt: Google OAuth Redirect/Code Flow (Express)

Use this prompt with the backend engineer/agent.

## Prompt

Implement classic Google OAuth 2.0 Authorization Code flow on the Express backend for xvago, with server-side code exchange and secure session cookie issuance.

### Frontend contract (already implemented)

- Frontend starts login by navigating browser to:
  - `GET /api/auth/google/start?returnTo=<relative-path>`
- `returnTo` is always a relative path (for example `/en`, `/en?auth=1&next=%2Fmy-bookings`, `/my-bookings`).
- Frontend expects backend to complete OAuth and finally redirect browser back to `returnTo` (or safe fallback).
- Frontend session detection is via existing `GET /api/auth/me` and `auth_token` cookie.

### Required backend endpoints

1. `GET /api/auth/google/start`

- Query params:
  - `returnTo` (optional, relative path only)
- Responsibilities:
  - Validate and normalize `returnTo` (must start with `/` and not `//`).
  - Generate `state` (required) and store with short TTL.
  - Persist `returnTo` server-side, tied to `state`.
  - Redirect (302) to Google authorization endpoint with:
    - `client_id`
    - `redirect_uri` (backend callback URL)
    - `response_type=code`
    - `scope=openid email profile`
    - `state`
    - `prompt=select_account` only if explicitly desired
    - `access_type=offline` only if refresh tokens are needed

2. `GET /api/auth/google/callback`

- Query params from Google:
  - `code`
  - `state`
  - `error` (optional)
- Responsibilities:
  - On `error`, redirect to safe fallback with error marker.
  - Verify `state` against server-side store/cookie and invalidate it (one-time use).
  - Exchange `code` for tokens using Google token endpoint (server-to-server).
  - Validate ID token claims (`iss`, `aud`, `exp`, `sub`, optionally `email_verified`).
  - Upsert/find user by Google subject (`sub`) and/or verified email.
  - Issue app session (`auth_token` cookie) exactly like existing auth flows.
  - Redirect browser to stored validated `returnTo` (fallback `/`).

### Security requirements

- Enforce strict `returnTo` validation:
  - allow only relative app paths.
  - reject absolute URLs to prevent open redirect.
- `state` must be random, high entropy, short TTL, one-time use.
- Prefer PKCE even in confidential client setup (recommended).
- Cookies:
  - `HttpOnly`, `Secure`, `SameSite=Lax` (or stricter if compatible), correct domain/path.
- Clear temporary OAuth state artifacts after callback success/failure.
- Rate-limit auth start/callback to reduce abuse.
- Log failures without leaking tokens/PII.

### Error redirect behavior

- If auth fails, redirect to a safe page and include machine-readable query key:
  - Example: `/en?auth_error=google_oauth_failed`
- Do not return raw token or sensitive details to frontend.

### Config / environment

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI` (must match Google Console exactly, e.g. `https://<api-domain>/api/auth/google/callback`)
- `JWT_SECRET` / session signing secret (existing)
- Any cookie domain settings used by current auth cookie

### Local dev (required exact values for current setup)

- Frontend runs on: `http://localhost:3001`
- Backend API origin runs on: `http://localhost:3000` (behind Next `/api` proxy)
- Frontend starts OAuth at: `http://localhost:3001/api/auth/google/start`
- Google redirect URI must be exactly:
  - `http://localhost:3001/api/auth/google/callback`
- Backend `GOOGLE_REDIRECT_URI` must be exactly:
  - `http://localhost:3001/api/auth/google/callback`
- Google Cloud Console -> OAuth client -> Authorized redirect URIs must include that exact URI.

### Compatibility notes

- Keep existing `GET /api/auth/me` and logout behavior unchanged.
- Keep existing `auth_token` cookie format unchanged so frontend auth context keeps working.
- Existing POST-based `/api/auth/google` can remain temporarily for backward compatibility, but redirect flow is now primary.

### Acceptance tests

1. Guest clicks Google login -> browser navigates to `/api/auth/google/start` -> Google -> callback -> redirected back -> `GET /api/auth/me` returns authenticated user.
2. Protected-flow case: start from `/en?auth=1&next=%2Fmy-bookings` -> after callback user ends on `/my-bookings` (or localized equivalent as configured).
3. Invalid `state` is rejected and no session cookie is issued.
4. Malicious `returnTo=https://evil.com` is ignored/rejected and user is redirected to safe fallback.
5. Logout clears cookie and `GET /api/auth/me` returns 401.
