# Popular Destinations API - Frontend Integration Guide

## Overview

The Popular Destinations API provides curated lists of domestic and international travel destinations based on the user's country and preferred language. The API automatically detects the user's country from Cloudflare headers and language from the Accept-Language header, making integration seamless.

## Endpoint Details

### Get Popular Destinations

**Endpoint:** `GET /api/destinations/popular`

**Purpose:** Retrieve 5 domestic destinations (within the user's country) and 5 international destinations (popular destinations abroad) with localized names, stable place IDs, coordinates, rationale, and enriched image metadata.

## Request Parameters

### Query Parameters

| Parameter | Type   | Required | Description                                    | Example                |
| --------- | ------ | -------- | ---------------------------------------------- | ---------------------- |
| `country` | string | Optional | ISO 3166-1 alpha-2 country code (2 characters) | `US`, `CZ`, `FR`, `GB` |

### Headers

| Header            | Required | Description                                                                           | Example                   |
| ----------------- | -------- | ------------------------------------------------------------------------------------- | ------------------------- |
| `Accept-Language` | Optional | Browser language preference, automatically parsed to supported locale                 | `en-US`, `fr-FR`, `de-DE` |
| `CF-IPCountry`    | Auto     | Cloudflare header (automatically set), used as fallback if country param not provided | `US`                      |

### Automatic Parameter Detection

The API uses intelligent fallback logic:

1. **Country Detection:**
   - First checks `country` query parameter
   - Falls back to `CF-IPCountry` header (Cloudflare)
   - Defaults to `US` if neither is available

2. **Locale Detection:**
   - Parses `Accept-Language` header
   - Extracts the primary language preference
   - Maps to supported locales (see Supported Locales section)
   - Defaults to `en` if not supported

## Response Structure

### Success Response (200 OK)

```json
{
  "country": "US",
  "locale": "en",
  "domesticDestinations": [
    {
      "id": "1c6a7c63-94a6-49a4-8dd6-8b5cc4bc9a5f",
      "placeId": "1c6a7c63-94a6-49a4-8dd6-8b5cc4bc9a5f",
      "destination": "New York, United States",
      "destinationLocalized": "New York",
      "countryCode": "US",
      "placeKind": "city",
      "latitude": 40.7128,
      "longitude": -74.006,
      "category": "domestic",
      "rank": 1,
      "reason": "Major culture, dining, shopping, and event destination.",
      "imageUrl": "https://cdn.example.com/images/new-york.jpg",
      "imageSource": "r2",
      "image": {
        "url": "https://cdn.example.com/images/new-york.jpg",
        "source": "r2",
        "alt": "New York skyline at sunset",
        "attribution": "Photo by Example Photographer on Pexels",
        "photographer": "Example Photographer",
        "providerPageUrl": "https://www.pexels.com/photo/...",
        "width": 2400,
        "height": 1600,
        "avgColor": "#64748b"
      }
    }
    // ... 3 more destinations
  ],
  "internationalDestinations": [
    {
      "destination": "Paris",
      "destinationLocalized": "Paris",
      "imageUrl": "https://cdn.example.com/images/paris.jpg",
      "imageSource": "r2"
    },
    {
      "destination": "Tokyo",
      "destinationLocalized": "Tokyo",
      "imageUrl": "https://pixabay.com/get/...",
      "imageSource": "pixabay"
    }
    // ... 3 more destinations
  ]
}
```

### Response Fields

| Field                       | Type   | Description                                       |
| --------------------------- | ------ | ------------------------------------------------- |
| `country`                   | string | Uppercase ISO country code used for the request   |
| `locale`                    | string | Lowercase locale code used for the request        |
| `domesticDestinations`      | array  | Array of 5 destinations within the user's country |
| `internationalDestinations` | array  | Array of 5 popular international destinations     |

### Destination Object

| Field                    | Type     | Required | Description                                                                                |
| ------------------------ | -------- | -------- | ------------------------------------------------------------------------------------------ |
| `destination`            | string   | Yes      | English name of the destination                                                            |
| `destinationLocalized`   | string   | Yes      | Localized name of the destination in the requested language                                |
| `id` / `placeId`         | string   | Yes      | Stable place UUID. Use this for hotel destination search and future POI/profile lookups    |
| `countryCode`            | string   | Optional | ISO country code for the destination                                                       |
| `placeKind`              | string   | Yes      | `city` or `region` for popular destinations                                                |
| `latitude` / `longitude` | number   | Optional | Cached geocoded coordinates                                                                |
| `category`               | string   | Yes      | `domestic` or `international`                                                              |
| `rank`                   | number   | Yes      | Sort order inside category                                                                 |
| `reason`                 | string   | Optional | Short rationale for why the destination is shown                                           |
| `tags`                   | string[] | Optional | Travel tags generated for display/search enrichment                                        |
| `image`                  | object   | Optional | Rich selected media object with URL, provider, attribution, dimensions, alt text           |
| `imageUrl`               | string   | Optional | Backward-compatible shortcut to `image.url`                                                |
| `imageSource`            | string   | Optional | Backward-compatible shortcut to `image.source` (`r2`, `pexels`, `pixabay`, or `wikimedia`) |

### Current Frontend Search Behavior

Popular destination cards currently open the external stays experience instead
of the deprecated internal `/destination/...` page. Build the external hotel
search URL with `placeId=<latitude>,<longitude>` when both coordinates are
present. If coordinates are unavailable, use the stable `placeId`/`id` UUID as
the fallback place identifier.

### Error Responses

#### 400 Bad Request - Invalid Country Code

```json
{
  "error": "Invalid country code. Must be ISO 3166-1 alpha-2 format (e.g., 'US', 'CZ')"
}
```

**Cause:** Country code is not exactly 2 characters

#### 400 Bad Request - Invalid Locale Code

```json
{
  "error": "Invalid locale code. Must be 2-10 characters (e.g., 'en', 'en-US')"
}
```

**Cause:** Locale code is too short (<2 chars) or too long (>10 chars)

#### 500 Internal Server Error

```json
{
  "error": "Failed to fetch popular destinations"
}
```

**Cause:** Server-side error (database, LLM service, etc.)

## Example Requests

### Example 1: Automatic Detection (Recommended)

Let the API automatically detect country and language from headers.

```javascript
// JavaScript/TypeScript
const response = await fetch('https://api.example.com/api/destinations/popular', {
  headers: {
    'Accept-Language': navigator.language, // Browser automatically sends this
  },
})

const data = await response.json()
console.log(data.domesticDestinations)
console.log(data.internationalDestinations)
```

### Example 2: Explicit Country

Override automatic country detection for specific use cases.

```javascript
// Get popular destinations for users in Czech Republic
const response = await fetch('https://api.example.com/api/destinations/popular?country=CZ', {
  headers: {
    'Accept-Language': 'cs-CZ',
  },
})

const data = await response.json()
// Returns Czech domestic destinations and international destinations with Czech names
```

### Example 3: Multiple Language Support

Handle different languages for the same country.

```javascript
// French user in France
const responseFR = await fetch('https://api.example.com/api/destinations/popular?country=FR', {
  headers: {
    'Accept-Language': 'fr-FR',
  },
})

// English user in France
const responseEN = await fetch('https://api.example.com/api/destinations/popular?country=FR', {
  headers: {
    'Accept-Language': 'en-US',
  },
})

// Both return the same destinations but with different localized names
```

### Example 4: React Integration with Error Handling

```typescript
import { useState, useEffect } from 'react';

interface Destination {
  destination: string;
  destinationLocalized: string;
  imageUrl?: string;
  imageSource?: 'r2' | 'pixabay';
}

interface PopularDestinationsResponse {
  country: string;
  locale: string;
  domesticDestinations: Destination[];
  internationalDestinations: Destination[];
}

export function usePopularDestinations(country?: string) {
  const [data, setData] = useState<PopularDestinationsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        setLoading(true);
        const url = country
          ? `/api/destinations/popular?country=${country}`
          : '/api/destinations/popular';

        const response = await fetch(url, {
          headers: {
            'Accept-Language': navigator.language
          }
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to fetch destinations');
        }

        const result = await response.json();
        setData(result);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchDestinations();
  }, [country]);

  return { data, loading, error };
}

// Usage in component
function PopularDestinationsWidget() {
  const { data, loading, error } = usePopularDestinations();

  if (loading) return <div>Loading destinations...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!data) return null;

  return (
    <div>
      <h2>Explore {data.country}</h2>
      <div className="domestic-destinations">
        {data.domesticDestinations.map(dest => (
          <div key={dest.destination}>
            {dest.imageUrl && (
              <img src={dest.imageUrl} alt={dest.destinationLocalized} />
            )}
            <h3>{dest.destinationLocalized}</h3>
          </div>
        ))}
      </div>

      <h2>International Destinations</h2>
      <div className="international-destinations">
        {data.internationalDestinations.map(dest => (
          <div key={dest.destination}>
            {dest.imageUrl && (
              <img src={dest.imageUrl} alt={dest.destinationLocalized} />
            )}
            <h3>{dest.destinationLocalized}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Supported Locales

The API supports the following language codes:

```
ar, bg, cs, da, de, el, en, es, fi, fr, he, hu, it, ja, kk, ko,
nl, no, pl, pt, pt_PT, ro, ru, sq, sr, sv, th, tr, uk, vi, zh_CN, zh_TW
```

### Locale Mapping Examples

The API intelligently maps Accept-Language header values:

| Accept-Language | Resolved Locale | Notes                                    |
| --------------- | --------------- | ---------------------------------------- |
| `en-US`         | `en`            | Base language extraction                 |
| `fr-CA`         | `fr`            | Base language extraction                 |
| `zh-CN`         | `zh_CN`         | Special handling for Chinese variants    |
| `zh-TW`         | `zh_TW`         | Special handling for Traditional Chinese |
| `pt-PT`         | `pt_PT`         | Special handling for European Portuguese |
| `pt-BR`         | `pt`            | Falls back to base Portuguese            |
| `de-DE`         | `de`            | Base language extraction                 |
| `xx-YY`         | `en`            | Unsupported language defaults to English |

## Caching Behavior

### Backend Caching

- **First Request:** Generated by AI (LLM) and stored in database (~2-3 seconds)
- **Subsequent Requests:** Served from database cache (~50-200ms)
- **Cache Key:** Combination of country code + locale (e.g., `US-en`, `CZ-cs`)
- **Cache Duration:** Indefinite (until manually invalidated)

### Image Caching

- **First Request:** Images are selected from Pexels first, then Pixabay/Wikimedia fallbacks when needed.
- **Quality Gate:** Candidate photos are scored for provider quality, landscape aspect ratio, dimensions, destination relevance, and obvious bad matches.
- **R2 Delivery:** Selected images are uploaded to R2 when assets storage is configured; otherwise the selected provider URL is returned with attribution.
- **Attribution:** Always display returned attribution when space allows, even when a provider does not strictly require it.

### Frontend Caching Recommendations

1. **Session Storage:** Cache for the user's session

```javascript
const cacheKey = `destinations-${country || 'auto'}`
const cached = sessionStorage.getItem(cacheKey)

if (cached) {
  return JSON.parse(cached)
}

const data = await fetchDestinations()
sessionStorage.setItem(cacheKey, JSON.stringify(data))
```

2. **React Query / SWR:** Use stale-while-revalidate strategy

```javascript
import useSWR from 'swr';

function usePopularDestinations(country?: string) {
  const url = country
    ? `/api/destinations/popular?country=${country}`
    : '/api/destinations/popular';

  return useSWR(url, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    dedupingInterval: 3600000, // 1 hour
  });
}
```

## Best Practices

### 1. Always Handle Missing Images

Images might be `undefined` for some destinations, especially on first request:

```javascript
{
  dest.imageUrl ? (
    <img src={dest.imageUrl} alt={dest.destinationLocalized} />
  ) : (
    <div className="placeholder-image">{dest.destinationLocalized}</div>
  )
}
```

### 2. Use imageSource for Optimization

Images from R2 are faster and more reliable than Pixabay:

```javascript
const isOptimized = dest.imageSource === 'r2'
const imgClass = isOptimized ? 'fast-image' : 'external-image'
```

### 3. Respect User Privacy

Don't manually override country unless necessary. The API automatically detects it:

```javascript
// Good - Let API detect country
fetch('/api/destinations/popular')

// Only override if user explicitly selects a country
fetch(`/api/destinations/popular?country=${userSelectedCountry}`)
```

### 4. Handle Errors Gracefully

Always provide fallback UI for errors:

```javascript
if (error) {
  return (
    <div className="error-state">
      <p>Unable to load destinations right now.</p>
      <button onClick={retry}>Try Again</button>
    </div>
  )
}
```

### 5. Use Localized Names for Display

Always display `destinationLocalized` to users, not `destination`:

```javascript
// Good
<h3>{dest.destinationLocalized}</h3>

// Bad - Shows English name even for non-English users
<h3>{dest.destination}</h3>
```

### 6. Prefetch on Hover

Improve UX by prefetching destination details when user hovers:

```javascript
<div
  onMouseEnter={() => prefetchDestinationDetails(dest.destination)}
  onClick={() => navigateToDestination(dest.destination)}
>
  {dest.destinationLocalized}
</div>
```

## Advanced: Cache Invalidation (Admin Only)

If you need to refresh outdated destinations (admin feature):

### Endpoint: `DELETE /api/destinations/popular/cache`

```javascript
// Invalidate cache for US-English destinations
await fetch('/api/destinations/popular/cache', {
  method: 'DELETE',
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer YOUR_ADMIN_TOKEN',
  },
  body: JSON.stringify({
    country: 'US',
    locale: 'en',
  }),
})

// Next request will regenerate destinations using LLM
```

## TypeScript Types

```typescript
export interface Destination {
  id: string
  placeId: string
  destination: string
  destinationLocalized: string
  countryCode?: string
  placeKind: 'city' | 'region'
  latitude?: number
  longitude?: number
  category: 'domestic' | 'international'
  rank: number
  reason?: string
  tags?: string[]
  image?: {
    id: string
    url: string
    source: 'r2' | 'pexels' | 'pixabay' | 'wikimedia'
    alt?: string
    attribution?: string
    photographer?: string
    photographerUrl?: string
    providerPageUrl?: string
    licenseName?: string
    licenseUrl?: string
    width?: number
    height?: number
    avgColor?: string
  }
  imageUrl?: string
  imageSource?: 'r2' | 'pexels' | 'pixabay' | 'wikimedia'
}

export interface PopularDestinationsResponse {
  country: string
  locale: string
  domesticDestinations: Destination[]
  internationalDestinations: Destination[]
}

export interface DestinationsErrorResponse {
  error: string
}

export type SupportedLocale =
  | 'ar'
  | 'bg'
  | 'cs'
  | 'da'
  | 'de'
  | 'el'
  | 'en'
  | 'es'
  | 'fi'
  | 'fr'
  | 'he'
  | 'hu'
  | 'it'
  | 'ja'
  | 'kk'
  | 'ko'
  | 'nl'
  | 'no'
  | 'pl'
  | 'pt'
  | 'pt_PT'
  | 'ro'
  | 'ru'
  | 'sq'
  | 'sr'
  | 'sv'
  | 'th'
  | 'tr'
  | 'uk'
  | 'vi'
  | 'zh_CN'
  | 'zh_TW'

export type CountryCode = string // ISO 3166-1 alpha-2 (2 characters)
```

## Troubleshooting

### Issue: Getting wrong country

**Problem:** API returns destinations for wrong country
**Solution:** Check if `CF-IPCountry` header is being set correctly by Cloudflare, or explicitly pass `country` parameter

### Issue: Images not loading

**Problem:** `imageUrl` is `undefined`
**Solution:** This is normal for first requests. Images will be available on next request. Always handle missing images in UI.

### Issue: Wrong language

**Problem:** Destination names are in wrong language
**Solution:** Ensure `Accept-Language` header is being sent correctly. Check browser's `navigator.language` value.

### Issue: Slow first request

**Problem:** First request takes 2-3 seconds
**Solution:** This is expected behavior when LLM generates new destinations. Subsequent requests are fast (<200ms). Consider showing loading state.

### Issue: Getting English even with different locale

**Problem:** Destinations are in English despite setting different locale
**Solution:** Check if the locale is in the supported list. Unsupported locales default to English.

## Performance Metrics

| Metric                     | Value       | Notes           |
| -------------------------- | ----------- | --------------- |
| First Request (Cache Miss) | 2-3 seconds | LLM generation  |
| Cached Request             | 50-200ms    | Database lookup |
| Response Size              | ~2-5 KB     | JSON payload    |
| Images from R2             | <100ms      | CDN delivery    |
| Images from Pixabay        | 200-500ms   | External API    |

## Support

For issues or questions, please contact the backend team or open an issue in the repository.

Last Updated: 2025-12-31
