# Hotel API Frontend Migration Guide

This guide lists the frontend changes required for the new clean hotel API.
The Node backend now returns supplier-neutral LiteAPI hotel data and no longer
supports RateHawk-shaped hotel fields.

## What Must Change

- Send the browser timezone on every API request:
  - Header: `X-Xvago-Time-Zone`
  - Value: `Intl.DateTimeFormat().resolvedOptions().timeZone`
  - Example values: `Europe/Berlin`, `America/New_York`, `Asia/Tokyo`
- Use camelCase request fields only:
  - `checkIn`
  - `checkOut`
  - `hotelId`
  - `hotelIds`
  - `destinationId`
  - `cityName`
  - `countryCode`
- Stop sending `nationality`. The backend reads `CF-IPCountry` and falls back to `CZ`.
- Stop reading old card fields:
  - `hid`
  - `showPrice`
  - `showCurrency`
  - `showRoomName`
  - `showMeal`
  - `meal`
  - `isPackage`
  - `features`
  - `roomsAvailable`
- Read normalized fields instead:
  - `hotelId`
  - `supplierCode`
  - `supplierHotelId`
  - `minRate`
  - `rooms`
  - `rooms[].board`
  - `rooms[].price`
  - `rooms[].cancellation`
  - `starRating`
  - `reviewRating`
  - `reviewCount`
  - `metadataFreshness`
- Displayed prices are sell prices. The backend applies `MARGIN_CONFIG.default`
  to LiteAPI tax-inclusive totals, keeps the result at or above LiteAPI
  `suggestedSellingPrice`, and adds `taxesAndFees[]` entries where
  `included: false`.

## Shared Request Headers

Attach these headers from the frontend API client so all endpoints interpret
relative dates consistently:

```ts
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

fetch(url, {
  ...options,
  headers: {
    ...options.headers,
    'X-Xvago-Time-Zone': timeZone,
  },
})
```

The backend uses `X-Xvago-Time-Zone` first, falls back to Cloudflare
`CF-Timezone` when present, and otherwise uses UTC.

## Shared Search Request

Hotel search requests must include dates, guests, and one location strategy.

```json
{
  "checkIn": "2026-06-01",
  "checkOut": "2026-06-05",
  "guests": [{ "adults": 2, "children": [] }],
  "currency": "USD",
  "latitude": 48.8566,
  "longitude": 2.3522,
  "radius": 20000,
  "limit": 50
}
```

Use one of:

- `latitude` + `longitude`
- `cityName` + `countryCode`
- `hotelIds`

`currency` is optional if the frontend relies on backend currency resolution.

## New Hotel Shape

Listings and room endpoints return hotels like this:

```ts
type HotelOffer = {
  hotelId: string
  supplierCode: string
  supplierHotelId: string
  availabilityStatus?: 'available' | 'no_rates'
  name?: string
  address?: string
  city?: string
  countryCode?: string
  starRating?: number
  reviewRating?: number
  reviewCount?: number
  mainImageUrl?: string
  images: string[]
  location?: { latitude?: number; longitude?: number }
  minRate?: { amount: number; currency: string }
  rooms: RoomOffer[]
  metadataFreshness?: {
    detailState: 'brief_only' | 'details_available'
    briefFetchedAt?: string
    detailsFetchedAt?: string
    lastSeenAt?: string
    stale: boolean
  }
}

type RoomOffer = {
  roomId?: string
  rateId?: string
  name?: string
  code?: string
  board?: { code?: string; name?: string }
  price?: { amount: number; currency: string }
  cancellation?: {
    refundable?: boolean
    freeCancellationBefore?: string | null
    description?: string | null
  }
}
```

## Endpoint Changes

### `POST /api/hotels/chat-search`

Use this for the async search flow.

```json
{
  "destination": "Paris, France",
  "checkIn": "2026-06-01",
  "checkOut": "2026-06-05",
  "guests": [{ "adults": 2, "children": [] }],
  "latitude": 48.8566,
  "longitude": 2.3522,
  "radius": 20000,
  "currency": "USD"
}
```

Initial response:

```json
{
  "searchId": "...",
  "status": "accepted",
  "message": "Search started successfully",
  "createdAt": "2026-06-01T10:00:00.000Z",
  "expiresAt": "2026-06-01T10:30:00.000Z",
  "metadata": { "locale": "en" }
}
```

Poll:

```json
POST /api/hotels/chat-search/status
{ "searchId": "..." }
```

Fetch results:

```json
POST /api/hotels/chat-search/results
{ "searchId": "...", "page": 1, "pageSize": 20 }
```

Results contain:

```json
{
  "searchId": "...",
  "createdAt": "2026-06-01T10:00:00.000Z",
  "expiresAt": "2026-06-01T10:30:00.000Z",
  "total": 12,
  "hotels": [
    {
      "hotelId": "lp2ba5e",
      "supplierCode": "liteapi",
      "supplierHotelId": "lp2ba5e",
      "name": "Example Hotel",
      "starRating": 4,
      "reviewRating": 8.8,
      "reviewCount": 200,
      "images": [],
      "minRate": { "amount": 136.02, "currency": "USD" },
      "rooms": []
    }
  ],
  "pagination": { "page": 1, "pageSize": 20, "totalPages": 1 }
}
```

Expired results return:

```json
{
  "error": "results_expired",
  "message": "Search results expired",
  "searchId": "...",
  "canRefetch": true
}
```

When `canRefetch` is true, start a new `/api/hotels/chat-search` request
using the artifact criteria saved from the chat result. If the saved check-in
date is now in the past, ask the user to edit dates first; the backend will not
auto-shift dates.

## AI Chat Hotel Artifact

AI hotel searches stream a `message.tool.result` payload with a generic travel
artifact:

```json
{
  "component": "travel_artifact",
  "text": "Hotels in Paris, France",
  "summary": "Found 12 hotels in Paris, France. 4 nights, 2 guests.",
  "artifact": {
    "kind": "hotel_search",
    "version": 1,
    "id": "search-id",
    "status": "fresh",
    "title": "Hotels in Paris, France",
    "createdAt": "2026-06-01T10:00:00.000Z",
    "expiresAt": "2026-06-01T10:30:00.000Z",
    "criteria": {
      "destination": {
        "query": "Paris",
        "name": "Paris, France",
        "coordinates": { "latitude": 48.8566, "longitude": 2.3522 }
      },
      "radius": 20000,
      "checkIn": "2026-06-01",
      "checkOut": "2026-06-05",
      "guests": [{ "adults": 2, "children": [] }],
      "currency": "USD",
      "residency": "CZ",
      "locale": "en"
    },
    "results": {
      "total": 12,
      "page": 1,
      "pageSize": 5,
      "totalPages": 3,
      "hotels": []
    },
    "actions": {
      "getPage": {
        "method": "POST",
        "endpoint": "/api/hotels/chat-search/results",
        "body": { "searchId": "search-id", "page": 2, "pageSize": 5 }
      },
      "refetch": {
        "method": "POST",
        "endpoint": "/api/hotels/chat-search",
        "body": {
          "destination": "Paris, France",
          "cityName": "Paris, France",
          "latitude": 48.8566,
          "longitude": 2.3522,
          "radius": 20000,
          "checkIn": "2026-06-01",
          "checkOut": "2026-06-05",
          "guests": [{ "adults": 2, "children": [] }],
          "currency": "USD"
        }
      },
      "updateSearch": {
        "editable": ["destination", "checkIn", "checkOut", "guests", "filters"]
      }
    }
  }
}
```

Render `artifact.results.hotels` inline as the chat cards. The artifact always
uses `pageSize: 5`; load additional pages through `actions.getPage`. The full
result set remains in Redis for 30 minutes. Chat artifacts are static snapshots:
when reopening a chat, render the saved prices exactly as returned and do not
refetch automatically. Use the artifact `refetch` action only after explicit
user intent.

Hotel-name searches can return matched hotels even when LiteAPI has no rates for
the selected dates. Those cards have `availabilityStatus: "no_rates"`,
`rooms: []`, and no `minRate`; display them as unavailable for those dates
rather than hiding them. If `artifact.results.total` is `0`, show a normal empty
state.

Hotel content metadata is cached separately in Postgres by
`supplierCode + supplierHotelId + locale`. Search stores LiteAPI `/data/hotels`
brief metadata for all candidate hotels returned by the search. Hotel detail
clicks fetch and cache fuller `/data/hotel` details only for the opened hotel.
Metadata older than 30 days can be served immediately while the backend refreshes
it in the background.

### `POST /api/hotels/hotel-page`

Use `hotelId`; do not send `hid`.

```json
{ "hotelId": "lp2ba5e" }
```

Response is hotel details:

```json
{
  "hotelId": "lp2ba5e",
  "supplierCode": "liteapi",
  "supplierHotelId": "lp2ba5e",
  "name": "Example Hotel",
  "address": "1 Main Street",
  "starRating": 4,
  "reviewRating": 8.8,
  "reviewCount": 200,
  "images": [],
  "metadataFreshness": {
    "detailState": "details_available",
    "briefFetchedAt": "2026-06-01T10:00:00.000Z",
    "detailsFetchedAt": "2026-06-01T10:00:00.000Z",
    "lastSeenAt": "2026-06-01T10:00:00.000Z",
    "stale": false
  }
}
```

Send `Accept-Language` from the frontend. The backend forwards the normalized
locale to LiteAPI as `language` and caches hotel metadata per locale.

### `POST /api/hotels/hotel-rooms`

Use this when opening a hotel details page or room selection view. This endpoint
returns richer room, board, price, and cancellation data than listing search.

```json
{
  "hotelId": "lp2ba5e",
  "checkIn": "2026-06-01",
  "checkOut": "2026-06-05",
  "guests": [{ "adults": 2, "children": [] }],
  "currency": "USD"
}
```

Use:

- `hotel` for the selected hotel offer.
- `rooms` for available room/rate options.
- `rooms[].price` for room price.
- `rooms[].board` for meal/board display.
- `rooms[].cancellation` for cancellation display.

### `POST /api/hotels/destination-search`

This remains available for saved popular destinations.

```json
{
  "destinationId": "paris-fr",
  "checkIn": "2026-06-01",
  "checkOut": "2026-06-05",
  "guests": [{ "adults": 2, "children": [] }],
  "radius": 20000
}
```

## Field Migration Table

| Old frontend field           | New frontend field                                 |
| ---------------------------- | -------------------------------------------------- |
| `hid`                        | `hotelId`                                          |
| `hotel_id`                   | `hotelId`                                          |
| `checkin` / `check_in`       | `checkIn`                                          |
| `checkout` / `check_out`     | `checkOut`                                         |
| `showPrice` + `showCurrency` | `minRate.amount` + `minRate.currency`              |
| `showRoomName`               | `rooms[].name`                                     |
| `meal` / `showMeal`          | `rooms[].board`                                    |
| `roomsAvailable`             | `rooms`                                            |
| `isPackage`                  | remove usage                                       |
| `features`                   | remove usage until real normalized amenities exist |

## UI Notes

- Listing cards should tolerate `rooms: []`; min-rates listing results may only
  include `minRate`.
- Listing cards should tolerate a missing `minRate`; when
  `availabilityStatus` is `"no_rates"`, show no-rates/unavailable copy for the
  selected dates.
- Room cards should be built from `/hotel-rooms`, not listing results.
- Store `hotelId` as a string everywhere.
- Treat `supplierCode` and `supplierHotelId` as backend/supplier identifiers;
  display `hotelId`, `name`, `minRate`, `starRating`, `reviewRating`,
  `reviewCount`, `address`, and `images`.
