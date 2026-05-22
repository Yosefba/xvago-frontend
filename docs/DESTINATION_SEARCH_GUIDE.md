# Frontend Integration Guide: Destination-Based Hotel Search

## Overview

This guide covers integrating the destination search API with a Next.js frontend. The backend provides endpoints for fetching popular destinations and searching hotels by destination UUID.

## API Endpoints Summary

| Endpoint                          | Method | Description                                        |
| --------------------------------- | ------ | -------------------------------------------------- |
| `/api/destinations/popular`       | GET    | Get popular destinations for user's country/locale |
| `/api/hotels/destination-search`  | POST   | Search hotels by stable place UUID                 |
| `/api/hotels/chat-search/status`  | POST   | Poll for search completion status                  |
| `/api/hotels/chat-search/results` | POST   | Get hotel search results                           |

---

## Step 1: Get Popular Destinations

**Endpoint**: `GET /api/destinations/popular`

**Query Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `country` | string | No | ISO 3166-1 alpha-2 code (e.g., `US`, `CZ`). Falls back to `CF-IPCountry` header or `US` |

**Headers**:
| Header | Description |
|--------|-------------|
| `Accept-Language` | Used to determine locale for destination names (e.g., `en-US`, `es`, `fr`) |

**Response**:

```json
{
  "country": "US",
  "locale": "en",
  "domesticDestinations": [
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "placeId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "destination": "New York, USA",
      "destinationLocalized": "Nueva York, EE.UU.",
      "countryCode": "US",
      "placeKind": "city",
      "latitude": 40.7128,
      "longitude": -74.006,
      "imageUrl": "https://assets.xvago.com/destinations/new-york-usa.jpg",
      "imageSource": "r2",
      "image": {
        "url": "https://assets.xvago.com/destinations/new-york-usa.jpg",
        "source": "r2",
        "alt": "New York skyline",
        "attribution": "Photo by Example Photographer on Pexels"
      }
    }
  ],
  "internationalDestinations": [
    {
      "id": "7g8h9i0j-1k2l-3m4n-5o6p-7q8r9s0t1u2v",
      "destination": "Paris, France",
      "destinationLocalized": "Paris, Francia",
      "imageUrl": "https://cdn.pixabay.com/photo/...",
      "imageSource": "pixabay"
    }
  ]
}
```

**Response Fields**:
| Field | Description |
|-------|-------------|
| `placeId` | Stable place UUID - use this for searching |
| `id` | Alias of `placeId` for compatibility |
| `destination` | Canonical English name |
| `destinationLocalized` | Name in user's locale |
| `imageUrl` | Destination image URL |
| `imageSource` | `r2` (CDN) or `pixabay` (external) |

---

## Step 2: Search Hotels by Destination

**Endpoint**: `POST /api/hotels/destination-search`

**Headers**:
| Header | Description |
|--------|-------------|
| `Content-Type` | `application/json` |
| `Accept-Language` | Locale for hotel results (e.g., `en-US`) |

**Request Body**:

```json
{
  "placeId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "destination_name_localized": "Nueva York, EE.UU.",
  "check_in": "2024-03-15",
  "check_out": "2024-03-18",
  "guests": [
    {
      "adults": 2,
      "children": []
    }
  ]
}
```

**Request Fields**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `placeId` | string | Yes | Stable UUID from popular destinations |
| `destination_name_localized` | string | No | Localized name to echo in response |
| `check_in` | string | Yes | Check-in date (YYYY-MM-DD) |
| `check_out` | string | Yes | Check-out date (YYYY-MM-DD) |
| `guests` | array | No | Room configurations (default: 1 room, 2 adults) |

**Response** (202 Accepted):

```json
{
  "searchId": "abc123def456",
  "destination": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "name": "New York, USA",
    "localizedName": "Nueva York, EE.UU."
  },
  "message": "Hotel search initiated. Poll /api/hotels/chat-search/status for status"
}
```

---

## Step 3: Poll for Search Status

**Endpoint**: `POST /api/hotels/chat-search/status`

**Request Body**:

```json
{
  "searchId": "abc123def456"
}
```

**Response**:

```json
{
  "searchId": "abc123def456",
  "status": "completed",
  "progress": 100,
  "message": "Search completed"
}
```

**Status Values**:
| Status | Description |
|--------|-------------|
| `processing` | Search in progress |
| `completed` | Results ready |
| `failed` | Search failed (check `error` field) |

---

## Step 4: Get Search Results

**Endpoint**: `POST /api/hotels/chat-search/results`

**Request Body**:

```json
{
  "searchId": "abc123def456"
}
```

**Response**: Array of hotel results with availability and pricing.

---

## Next.js Integration

### Types

```typescript
// types/destination.ts

export interface Destination {
  id: string
  destination: string
  destinationLocalized: string
  imageUrl?: string
  imageSource?: 'r2' | 'pixabay'
}

export interface PopularDestinationsResponse {
  country: string
  locale: string
  domesticDestinations: Destination[]
  internationalDestinations: Destination[]
}

export interface DestinationSearchRequest {
  destination_id: string
  destination_name_localized?: string
  check_in: string
  check_out: string
  guests: Array<{
    adults: number
    children: number[]
  }>
}

export interface DestinationSearchResponse {
  searchId: string
  destination: {
    id: string
    name: string
    localizedName: string
  }
  message: string
}

export interface SearchStatus {
  searchId: string
  status: 'processing' | 'completed' | 'failed'
  progress: number
  message: string
  error?: string
}
```

### API Client

```typescript
// lib/api/destinations.ts

const API_BASE = process.env.NEXT_PUBLIC_API_URL

export async function getPopularDestinations(
  country?: string,
  locale: string = 'en'
): Promise<PopularDestinationsResponse> {
  const params = new URLSearchParams()
  if (country) params.set('country', country)

  const response = await fetch(`${API_BASE}/api/destinations/popular?${params}`, {
    headers: {
      'Accept-Language': locale,
    },
  })

  if (!response.ok) {
    throw new Error('Failed to fetch popular destinations')
  }

  return response.json()
}

export async function searchByDestination(
  request: DestinationSearchRequest,
  locale: string = 'en'
): Promise<DestinationSearchResponse> {
  const response = await fetch(`${API_BASE}/api/hotels/destination-search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept-Language': locale,
    },
    body: JSON.stringify(request),
  })

  if (response.status === 404) {
    throw new Error('Destination not found')
  }

  if (response.status === 400) {
    const error = await response.json()
    throw new Error(error.error)
  }

  if (!response.ok) {
    throw new Error('Failed to search hotels')
  }

  return response.json()
}

export async function pollSearchStatus(searchId: string): Promise<SearchStatus> {
  const response = await fetch(`${API_BASE}/api/hotels/chat-search/status`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ searchId }),
  })

  if (!response.ok) {
    throw new Error('Failed to get search status')
  }

  return response.json()
}

export async function getSearchResults(searchId: string): Promise<any> {
  const response = await fetch(`${API_BASE}/api/hotels/chat-search/results`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ searchId }),
  })

  if (!response.ok) {
    throw new Error('Failed to get search results')
  }

  return response.json()
}
```

### React Hook

```typescript
// hooks/useDestinationSearch.ts

import { useState, useCallback, useRef } from 'react'
import { searchByDestination, pollSearchStatus, getSearchResults } from '@/lib/api/destinations'
import type { Destination, SearchStatus } from '@/types/destination'

interface UseDestinationSearchOptions {
  pollingInterval?: number
  maxPollingAttempts?: number
}

export function useDestinationSearch(options: UseDestinationSearchOptions = {}) {
  const { pollingInterval = 2000, maxPollingAttempts = 60 } = options

  const [isSearching, setIsSearching] = useState(false)
  const [status, setStatus] = useState<SearchStatus | null>(null)
  const [results, setResults] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const pollingRef = useRef<NodeJS.Timeout | null>(null)
  const attemptsRef = useRef(0)

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearTimeout(pollingRef.current)
      pollingRef.current = null
    }
    attemptsRef.current = 0
  }, [])

  const search = useCallback(
    async (
      destination: Destination,
      checkIn: string,
      checkOut: string,
      guests: Array<{ adults: number; children: number[] }>,
      locale: string = 'en'
    ) => {
      setIsSearching(true)
      setError(null)
      setResults(null)
      setStatus(null)
      stopPolling()

      try {
        // Start the search
        const { searchId, destination: destInfo } = await searchByDestination(
          {
            destination_id: destination.id,
            destination_name_localized: destination.destinationLocalized,
            check_in: checkIn,
            check_out: checkOut,
            guests,
          },
          locale
        )

        // Poll for completion
        const poll = async () => {
          if (attemptsRef.current >= maxPollingAttempts) {
            setError('Search timed out')
            setIsSearching(false)
            return
          }

          attemptsRef.current++

          try {
            const statusData = await pollSearchStatus(searchId)
            setStatus(statusData)

            if (statusData.status === 'completed') {
              const resultsData = await getSearchResults(searchId)
              setResults(resultsData)
              setIsSearching(false)
            } else if (statusData.status === 'failed') {
              setError(statusData.error || 'Search failed')
              setIsSearching(false)
            } else {
              // Continue polling
              pollingRef.current = setTimeout(poll, pollingInterval)
            }
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Polling failed')
            setIsSearching(false)
          }
        }

        poll()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed')
        setIsSearching(false)
      }
    },
    [pollingInterval, maxPollingAttempts, stopPolling]
  )

  const reset = useCallback(() => {
    stopPolling()
    setIsSearching(false)
    setStatus(null)
    setResults(null)
    setError(null)
  }, [stopPolling])

  return {
    search,
    reset,
    isSearching,
    status,
    results,
    error,
    progress: status?.progress ?? 0,
  }
}
```

### Component Example

```tsx
// components/PopularDestinations.tsx

'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { getPopularDestinations } from '@/lib/api/destinations'
import type { Destination, PopularDestinationsResponse } from '@/types/destination'

interface Props {
  locale: string
  country?: string
}

export function PopularDestinations({ locale, country }: Props) {
  const router = useRouter()
  const [data, setData] = useState<PopularDestinationsResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPopularDestinations(country, locale)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [country, locale])

  const handleDestinationClick = (destination: Destination) => {
    // Create SEO-friendly slug
    const slug = destination.destination
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')

    // Navigate with destination data in query params
    const params = new URLSearchParams({
      destination_id: destination.id,
      destination_name: destination.destination,
      destination_localized: destination.destinationLocalized,
    })

    router.push(`/hotels/${slug}?${params}`)
  }

  if (loading) return <div>Loading destinations...</div>
  if (!data) return null

  return (
    <div>
      <section>
        <h2>Explore {data.country}</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {data.domesticDestinations.map(dest => (
            <DestinationCard
              key={dest.id}
              destination={dest}
              onClick={() => handleDestinationClick(dest)}
            />
          ))}
        </div>
      </section>

      <section>
        <h2>International Destinations</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {data.internationalDestinations.map(dest => (
            <DestinationCard
              key={dest.id}
              destination={dest}
              onClick={() => handleDestinationClick(dest)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

function DestinationCard({
  destination,
  onClick,
}: {
  destination: Destination
  onClick: () => void
}) {
  return (
    <button onClick={onClick} className="group relative aspect-[4/3] overflow-hidden rounded-lg">
      {destination.imageUrl && (
        <Image
          src={destination.imageUrl}
          alt={destination.destinationLocalized}
          fill
          className="object-cover transition-transform group-hover:scale-105"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
      <span className="absolute bottom-2 left-2 font-medium text-white">
        {destination.destinationLocalized}
      </span>
    </button>
  )
}
```

### Current Frontend Routing

The current frontend does not route popular-destination searches through the
deprecated internal `/destination/...` page. When the user selects a popular
destination and searches, the app opens the external stays experience via LiteAPI
SSO:

```txt
https://stays.xvago.com/hotels?source=hotels&placeId=<latitude>,<longitude>&...
```

Use `latitude` and `longitude` from `/api/destinations/popular` when both are
available. If coordinates are missing, fall back to the stable `placeId`/`id`
from the same destination object.

The internal `POST /api/hotels/destination-search` flow remains documented above
for backend/API clients and for any future internal destination-results UI, but
it is not the active popular-destination navigation path in the frontend.

---

## Error Handling

| Status | Error                         | Action                          |
| ------ | ----------------------------- | ------------------------------- |
| 400    | Invalid country/locale code   | Validate inputs                 |
| 400    | Could not geocode destination | Destination name may be invalid |
| 404    | Destination not found         | UUID is invalid or expired      |
| 500    | Failed to search hotels       | Retry or show error             |

```typescript
try {
  const response = await searchByDestination(request)
} catch (error) {
  if (error.message === 'Destination not found') {
    // Refetch popular destinations - the UUID may have changed
    await refetchDestinations()
  } else if (error.message.includes('geocode')) {
    // Show user-friendly message
    showError('Unable to find this location. Please try another destination.')
  } else {
    showError('Something went wrong. Please try again.')
  }
}
```

---

## Performance Tips

1. **Cache popular destinations** - They rarely change, cache for 5-10 minutes client-side
2. **Prefetch images** - Use `next/image` with `priority` for above-fold destinations
3. **Optimistic UI** - Show destination info immediately while search runs
4. **Polling backoff** - Consider exponential backoff for long searches

---

## Migration from Old API

### Before (Deprecated)

```json
POST /api/hotels/chat-search
{
  "destination_id": "md5-hash-value",
  "destination_name": "New York, USA",
  "check_in": "2024-03-15",
  "check_out": "2024-03-18"
}
```

### After (Current)

```json
POST /api/hotels/destination-search
{
  "destination_id": "database-uuid",
  "destination_name_localized": "Nueva York, EE.UU.",
  "check_in": "2024-03-15",
  "check_out": "2024-03-18"
}
```

**Key differences**:

- UUID is now a database primary key (not MD5 hash)
- No need to send `destination_name` - backend looks it up
- Optional `destination_name_localized` for localized response
- Dedicated endpoint for destination-based searches
