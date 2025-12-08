# Autocomplete API - Frontend Integration Guide

## Overview

The Autocomplete API provides AI-powered query suggestions for the hotel booking platform. It generates 3 natural, relevant completions based on partial user input.

## Endpoint Details

**URL:** `POST /api/autocomplete`

**Authentication:** Required (Bearer token)

**Rate Limiting:** 20 requests per minute per IP

**Headers:**
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

---

## Request

### Request Body

```typescript
{
  query: string; // The partial query (1-256 characters)
}
```

### Example Request

```json
{
  "query": "looking for a hotel in"
}
```

---

## Response

### Success Response (200 OK)

```typescript
{
  query: string;         // Echo of the input query
  suggestions: string[]; // Array of 3 autocomplete suggestions
}
```

### Example Response

```json
{
  "query": "looking for a hotel in",
  "suggestions": [
    "looking for a hotel in Paris with Eiffel Tower views for next weekend",
    "looking for a hotel in New York near Times Square under $200 per night",
    "looking for a hotel in Tokyo with traditional amenities and breakfast included"
  ]
}
```

### Error Responses

#### 400 Bad Request
```json
{
  "error": "Query is required"
}
```

#### 401 Unauthorized
```json
{
  "error": "Authentication required"
}
```

#### 429 Too Many Requests
```json
{
  "error": "Too many autocomplete requests, please try again later."
}
```

**Rate Limit Headers:**
- `RateLimit-Limit`: Maximum requests allowed per window
- `RateLimit-Remaining`: Remaining requests in current window
- `RateLimit-Reset`: Time when the rate limit window resets

---

## Frontend Implementation Examples

### React with Fetch

```typescript
import { useState, useCallback, useEffect } from 'react';

interface AutocompleteResponse {
  query: string;
  suggestions: string[];
}

function useAutocomplete(apiBaseUrl: string, authToken: string) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSuggestions = useCallback(async (query: string) => {
    if (!query || query.length < 3) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${apiBaseUrl}/api/autocomplete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch suggestions');
      }

      const data: AutocompleteResponse = await response.json();
      setSuggestions(data.suggestions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, [apiBaseUrl, authToken]);

  return { suggestions, isLoading, error, fetchSuggestions };
}

// Usage in a component
function SearchBar() {
  const { suggestions, isLoading, error, fetchSuggestions } = useAutocomplete(
    'http://localhost:3000',
    'your-jwt-token'
  );
  const [query, setQuery] = useState('');

  // Debounce the autocomplete requests
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query) {
        fetchSuggestions(query);
      }
    }, 300); // Wait 300ms after user stops typing

    return () => clearTimeout(timeoutId);
  }, [query, fetchSuggestions]);

  return (
    <div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for hotels..."
      />
      {isLoading && <div>Loading suggestions...</div>}
      {error && <div className="error">{error}</div>}
      {suggestions.length > 0 && (
        <ul className="suggestions">
          {suggestions.map((suggestion, index) => (
            <li
              key={index}
              onClick={() => setQuery(suggestion)}
            >
              {suggestion}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

### React with Axios

```typescript
import axios from 'axios';
import { useState, useCallback } from 'react';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

async function getAutocompleteSuggestions(query: string): Promise<string[]> {
  try {
    const { data } = await api.post<AutocompleteResponse>('/autocomplete', {
      query,
    });
    return data.suggestions;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.data?.error || 'Failed to fetch suggestions');
    }
    throw error;
  }
}
```

### Vanilla JavaScript

```javascript
async function getAutocompleteSuggestions(query) {
  const authToken = localStorage.getItem('authToken');

  try {
    const response = await fetch('http://localhost:3000/api/autocomplete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }

    const data = await response.json();
    return data.suggestions;
  } catch (error) {
    console.error('Autocomplete error:', error);
    return [];
  }
}

// Usage with debouncing
let debounceTimer;
const searchInput = document.getElementById('search-input');

searchInput.addEventListener('input', (e) => {
  clearTimeout(debounceTimer);

  debounceTimer = setTimeout(async () => {
    const query = e.target.value;
    if (query.length >= 3) {
      const suggestions = await getAutocompleteSuggestions(query);
      displaySuggestions(suggestions);
    }
  }, 300);
});
```

---

## Best Practices

### 1. Debouncing

Always debounce autocomplete requests to avoid hitting rate limits:

```typescript
import { debounce } from 'lodash';

const debouncedFetch = debounce((query: string) => {
  fetchSuggestions(query);
}, 300);
```

### 2. Minimum Query Length

Only trigger autocomplete after a minimum number of characters (e.g., 3):

```typescript
if (query.length >= 3) {
  fetchSuggestions(query);
}
```

### 3. Error Handling

Handle rate limiting gracefully:

```typescript
if (response.status === 429) {
  const retryAfter = response.headers.get('RateLimit-Reset');
  // Show user a friendly message
  showMessage('Too many requests. Please wait a moment and try again.');
}
```

### 4. Caching

Consider caching recent suggestions to reduce API calls:

```typescript
const cache = new Map<string, string[]>();

async function getCachedSuggestions(query: string) {
  if (cache.has(query)) {
    return cache.get(query)!;
  }

  const suggestions = await fetchSuggestions(query);
  cache.set(query, suggestions);
  return suggestions;
}
```

### 5. Accessibility

Implement proper ARIA attributes for screen readers:

```html
<input
  type="text"
  role="combobox"
  aria-autocomplete="list"
  aria-controls="suggestions-list"
  aria-expanded={suggestions.length > 0}
/>
<ul id="suggestions-list" role="listbox">
  {suggestions.map((suggestion, index) => (
    <li role="option" tabIndex={0}>
      {suggestion}
    </li>
  ))}
</ul>
```

---

## Testing

### cURL Example

```bash
curl -X POST http://localhost:3000/api/autocomplete \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"query": "hotel in Paris"}'
```

### Postman/Insomnia

1. Set method to `POST`
2. URL: `http://localhost:3000/api/autocomplete`
3. Headers:
   - `Content-Type: application/json`
   - `Authorization: Bearer YOUR_JWT_TOKEN`
4. Body (raw JSON):
```json
{
  "query": "hotel in Paris"
}
```

---

## Rate Limiting Details

- **Window:** 1 minute (60 seconds)
- **Max Requests:** 20 per window per IP
- **Headers Returned:**
  - `RateLimit-Limit`: 20
  - `RateLimit-Remaining`: Remaining requests
  - `RateLimit-Reset`: Unix timestamp when the window resets

### Handling Rate Limits

```typescript
function handleRateLimit(headers: Headers) {
  const limit = headers.get('RateLimit-Limit');
  const remaining = headers.get('RateLimit-Remaining');
  const reset = headers.get('RateLimit-Reset');

  if (remaining === '0') {
    const resetTime = new Date(parseInt(reset!) * 1000);
    console.warn(`Rate limit reached. Resets at ${resetTime.toLocaleTimeString()}`);
  }
}
```

---

## TypeScript Types

```typescript
// Request
interface AutocompleteRequest {
  query: string;
}

// Response
interface AutocompleteResponse {
  query: string;
  suggestions: string[];
}

// Error
interface ApiError {
  error: string;
}
```

---

## Support

For issues or questions:
- Check the rate limit headers if you're getting 429 errors
- Ensure your JWT token is valid and not expired
- Verify the query length is between 1-256 characters
- Contact the backend team if issues persist
