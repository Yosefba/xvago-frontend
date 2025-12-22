# API Error Handling Guide

## Hotel Availability Endpoint

### Endpoint

`POST /api/hotels/hotel-rooms`

### Request Body

```json
{
  "hid": 12345,
  "checkin": "2025-01-15",
  "checkout": "2025-01-20",
  "guests": [{ "adults": 2, "children": [] }],
  "searchId": "optional-search-id"
}
```

### Response Scenarios

#### 1. Success - Rooms Available (200 OK)

```json
{
  "roomsAvailable": [
    {
      "roomName": "Deluxe Room",
      "price": 150.0,
      "images": ["url1", "url2"],
      "bathroom": "Private bathroom",
      "roomAmenities": ["wifi", "tv"],
      "showRoomAmenities": [
        { "value": "wifi", "name": "Wi-Fi" },
        { "value": "tv", "name": "Television" }
      ]
    }
  ]
}
```

**Frontend Action:** Display available rooms to the user.

---

#### 2. No Availability (404 Not Found)

```json
{
  "error": "No availability",
  "message": "No rooms available for hotel ID 12345",
  "available": false
}
```

**Frontend Action:**

- Show a user-friendly message: "Unfortunately, there are no rooms available for your selected dates."
- Suggest alternative actions:
  - "Try different dates"
  - "View similar hotels"
  - "Set up price alert"

**Example Frontend Code:**

```typescript
try {
  const response = await fetch('/api/hotels/hotel-rooms', {
    method: 'POST',
    body: JSON.stringify(requestData),
  })

  if (response.status === 404) {
    const data = await response.json()
    // Show no availability UI
    showNoAvailabilityMessage({
      hotelId: requestData.hid,
      message: 'No rooms available for your selected dates',
      suggestions: ['Try different dates', 'View similar hotels'],
    })
    return
  }

  if (response.ok) {
    const rooms = await response.json()
    displayRooms(rooms)
  }
} catch (error) {
  handleNetworkError(error)
}
```

---

#### 3. Bad Request - Missing Parameters (400 Bad Request)

```json
{
  "error": "Missing required fields",
  "details": "hid, checkin, checkout, and guests are required"
}
```

**Frontend Action:** This indicates a client-side bug. Log the error and show a generic error message.

---

#### 4. Provider Service Unavailable (503 Service Unavailable)

```json
{
  "error": "Failed to fetch hotel availability. Please try again later.",
  "statusCode": 503
}
```

**Frontend Action:**

- Show retry option: "Our hotel provider is temporarily unavailable. Please try again in a few moments."
- Implement exponential backoff retry logic (optional)

**Example Retry Logic:**

```typescript
async function fetchWithRetry(url: string, options: any, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(url, options)

      if (response.status === 503 && i < maxRetries - 1) {
        // Wait before retry: 1s, 2s, 4s
        await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)))
        continue
      }

      return response
    } catch (error) {
      if (i === maxRetries - 1) throw error
    }
  }
}
```

---

#### 5. Unexpected Server Error (500 Internal Server Error)

```json
{
  "error": "An unexpected error occurred while fetching hotel availability"
}
```

**Frontend Action:**

- Show generic error message
- Log the error to your monitoring service (Sentry, LogRocket, etc.)
- Provide support contact option

---

## Status Code Quick Reference

| Status Code | Meaning             | User Action                         |
| ----------- | ------------------- | ----------------------------------- |
| **200**     | Success             | Display results                     |
| **400**     | Bad Request         | Client bug - log and report         |
| **404**     | No Availability     | Show "no rooms available" message   |
| **503**     | Service Unavailable | Show retry option                   |
| **500**     | Server Error        | Show generic error, contact support |

---

## Best Practices for Frontend

### 1. Always Check Response Status

```typescript
const response = await fetch(url, options)

// Don't just check response.ok
if (response.status === 404) {
  // Handle no availability
} else if (response.status === 503) {
  // Handle provider error
} else if (response.ok) {
  // Handle success
} else {
  // Handle other errors
}
```

### 2. Distinguish Between Error Types

```typescript
interface ApiError {
  error: string
  message?: string
  available?: boolean
  statusCode?: number
}

function handleHotelAvailabilityError(status: number, error: ApiError) {
  switch (status) {
    case 404:
      return {
        type: 'NO_AVAILABILITY',
        userMessage: 'No rooms available for your selected dates',
        showAlternatives: true,
      }
    case 503:
      return {
        type: 'PROVIDER_ERROR',
        userMessage: 'Service temporarily unavailable. Please try again.',
        allowRetry: true,
      }
    case 500:
      return {
        type: 'SERVER_ERROR',
        userMessage: 'Something went wrong. Please contact support.',
        showSupport: true,
      }
    default:
      return {
        type: 'UNKNOWN_ERROR',
        userMessage: 'An error occurred. Please try again.',
        allowRetry: true,
      }
  }
}
```

### 3. Provide Helpful User Messages

❌ **Bad:**

```
Error 404: No availability found for hotel ID 12345
```

✅ **Good:**

```
No rooms available for your selected dates (Jan 15-20, 2025)

Try:
• Adjusting your dates
• Changing number of guests
• Viewing similar hotels nearby
```

### 4. Loading States

Always show appropriate loading states while fetching:

```typescript
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);
const [availability, setAvailability] = useState(null);

async function fetchAvailability() {
  setLoading(true);
  setError(null);

  try {
    const response = await fetch(...);

    if (response.status === 404) {
      setError('NO_AVAILABILITY');
      return;
    }

    if (!response.ok) {
      throw new Error('Failed to fetch');
    }

    const data = await response.json();
    setAvailability(data);
  } catch (err) {
    setError('NETWORK_ERROR');
  } finally {
    setLoading(false);
  }
}
```

---

## Migration Notes

If you were previously handling all errors as 500 errors:

### Before:

```typescript
catch (error) {
  // Everything was a 500 error
  showError("Failed to fetch hotel availability. Please try again later.");
}
```

### After:

```typescript
catch (error) {
  if (response.status === 404) {
    // Now you can show a specific "no availability" UI
    showNoAvailabilityUI();
  } else if (response.status === 503) {
    // Show service unavailable with retry
    showServiceUnavailable({ allowRetry: true });
  } else {
    // Generic error
    showError("An error occurred. Please try again.");
  }
}
```

This gives you much better UX and helps users understand what's happening!
