# Favorites API - Frontend Integration Guide

## Setup

```bash
# Run migration first
psql -U postgres -d your_db -f migrations/add-favorite-hotels.sql
```

## API Endpoints

### 1. Get All Favorites

```typescript
GET /api/favorites/hotels

// Response
{
  "count": 2,
  "favorites": [{
    "favoriteId": "uuid",
    "hotelHid": 123,
    "favoritedAt": "2025-01-15T10:30:00Z",
    "hotel": {
      "hid": 123,
      "name": "Grand Hotel",
      "address": "123 Main St",
      "starRating": 5,
      "mainImage": "url.jpg",  // First image for card thumbnail
      "images": ["url1.jpg", "url2.jpg"],
      "region": { "name": "Paris", "countryCode": "FR" }
    }
  }]
}
```

### 2. Add to Favorites

```typescript
POST /api/favorites/hotels
Body: { "hotelHid": 123 }

// Returns same format as above with full hotel data
```

### 3. Remove from Favorites

```typescript
DELETE /api/favorites/hotels/123

// Response
{ "message": "Hotel removed from favorites" }
```

### 4. Check if Favorited

```typescript
GET /api/favorites/hotels/123/check

// Response
{ "isFavorite": true, "favorite": {...} }
```

## React Example

```tsx
// Add/Remove favorite
const toggleFavorite = async (hotelHid: number) => {
  const isFav = favorites.includes(hotelHid)

  if (isFav) {
    await fetch(`/api/favorites/hotels/${hotelHid}`, { method: 'DELETE' })
  } else {
    await fetch('/api/favorites/hotels', {
      method: 'POST',
      body: JSON.stringify({ hotelHid }),
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

// Display favorites page
const { data } = await fetch('/api/favorites/hotels').then(r => r.json())
data.favorites.map(fav => (
  <HotelCard
    key={fav.hotelHid}
    name={fav.hotel.name}
    image={fav.hotel.mainImage}
    rating={fav.hotel.starRating}
    address={fav.hotel.address}
    region={fav.hotel.region?.name}
  />
))
```

## Notes

- All endpoints require authentication (auth_token cookie)
- Use `?idsOnly=true` for quick favorite checks without full data
- `mainImage` is always the first image in the array for convenience
