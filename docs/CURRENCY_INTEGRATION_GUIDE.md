# Frontend Currency Integration Guide

This backend now resolves display currency server-side and persists it.
Supplier settlement remains fixed to `EUR`.

## Supported currencies

`AED`, `AMD`, `ARS`, `AUD`, `AZN`, `BHD`, `BRL`, `CAD`, `CHF`, `CLP`, `CNY`, `COP`, `CVE`, `CZK`, `DKK`, `DOP`, `EGP`, `EUR`, `FJD`, `GBP`, `GEL`, `GHS`, `HKD`, `HUF`, `IDR`, `ILS`, `INR`, `ISK`, `JOD`, `JPY`, `KRW`, `KWD`, `KZT`, `LKR`, `MAD`, `MNT`, `MUR`, `MXN`, `MYR`, `NGN`, `NOK`, `NZD`, `OMR`, `PEN`, `PHP`, `PKR`, `PLN`, `QAR`, `RON`, `RUB`, `SAR`, `SEK`, `SGD`, `THB`, `TRY`, `TWD`, `UAH`, `USD`, `VND`, `XOF`, `XPF`, `ZAR`

The backend exposes the supported codes for the frontend currency picker:

`GET /api/currencies`

```json
{
  "data": ["AED", "AMD", "ARS"]
}
```

Frontend should fetch this endpoint and cache the result, rather than keeping a separate hardcoded list. The backend remains the source of truth and rejects unsupported currency codes.

Currency names are presentation concerns. Frontend can localize labels with `Intl.DisplayNames`, an i18n library, or product-specific translations:

```ts
const displayNames = new Intl.DisplayNames(locale, { type: 'currency' })
const label = displayNames.of('USD') ?? 'USD'
```

## Resolution order (no legacy request override)

1. Logged-in user profile `displayCurrency`
2. Currency cookie: `xvago_currency`
3. Geo detection from `CF-IPCountry`
4. Default `USD`

## Session behavior

- During `/api/hotels/*` requests, backend resolves currency cookie-first:
  account `displayCurrency` -> `xvago_currency` -> geo -> `USD`.
- Profile currency sync happens on auth flows and manual update endpoint:
  `PUT /api/auth/preferences/currency`.

## Cookies

- `xvago_currency`: set when user manually chooses currency; authoritative until user changes again.

The cookie is readable by frontend, but backend still validates and enforces allowed currency codes.

## Frontend integration requirements

1. Do not send `currency` in hotel search/availability requests anymore.
2. Use backend-returned currency metadata:

- `effectiveCurrency`
- `currencySource`

3. Populate the currency picker from `GET /api/currencies`.
4. On manual user change, call `PUT /api/auth/preferences/currency`.
5. After manual change, start a fresh search and discard old `searchId`/`hash`/`prebookId`.

## Manual currency endpoint

`PUT /api/auth/preferences/currency`

Request:

```json
{
  "currency": "USD"
}
```

Response:

```json
{
  "currency": "USD",
  "persistedToProfile": true
}
```

- If authenticated, preference is saved to profile and synced across devices.
- If guest, only the currency cookie is updated.

## Hotel API examples

### Start search

`POST /api/hotels/chat-search`

```json
{
  "destination": "Tel Aviv",
  "check_in": "2026-03-10",
  "check_out": "2026-03-12",
  "guests": [{ "adults": 2, "children": [] }]
}
```

Response includes:

- `searchId`
- `effectiveCurrency`
- `currencySource`

### Room availability

`POST /api/hotels/hotel-rooms`

```json
{
  "hotelId": "lp2ba5e",
  "checkIn": "2026-03-10",
  "checkOut": "2026-03-12",
  "guests": [{ "adults": 2, "children": [] }],
  "searchId": "<same searchId>"
}
```

Response includes:

- provider availability payload
- `effectiveCurrency`
- `currencySource`

## Notes

- Amounts are strings; avoid floating-point math in frontend.
- Margin is applied by backend in display currency flow.
- Refund/cancellation amounts remain tied to booking currency captured at booking time.
