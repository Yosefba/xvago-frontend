# LiteAPI SSO Frontend Integration

The backend creates LiteAPI whitelabel magic-login links for authenticated
Xvago users. The frontend should request a link, then redirect the browser to
the returned URL unchanged.

## Endpoint

```http
POST /api/auth/liteapi-sso/link
Content-Type: application/json
```

Send credentials/cookies with the request.

```ts
const response = await fetch("/api/auth/liteapi-sso/link", {
  method: "POST",
  credentials: "include",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ redirectUrl: "/hotels" }),
});

if (!response.ok) {
  // Handle the errors below.
  throw new Error("Failed to start LiteAPI SSO");
}

const { data } = await response.json();
const { loginUrl } = data;
window.location.assign(loginUrl);
```

`redirectUrl` is optional and defaults to `/hotels`. It must be a relative path,
for example `/hotels`, `/hotel/lp2ba5e`, or `/hotels?destination=Paris`.

## Important Rules

- Do not parse, rewrite, append parameters to, or proxy `loginUrl`.
- Use a normal browser navigation with `window.location.assign(loginUrl)`.
- The user must already be signed in to Xvago.

## Error Handling

- `401`: user is not signed in to Xvago; show the Xvago sign-in flow first.
- `400 invalid_redirect_url`: the supplied `redirectUrl` was not a safe relative path.
- `502 liteapi_sso_failed`: LiteAPI did not create a link; show a retry/support message.

## Backend/PBO Requirements

LiteAPI PBO must have Customer Login enabled, SSO enabled, and an SSO Redirect
URL configured as the fallback for expired or invalid magic links.
