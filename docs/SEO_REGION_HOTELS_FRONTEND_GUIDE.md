# SEO Region Hotels Frontend Integration

Use this endpoint to render crawler-friendly hotel listing pages by region, without availability or search bootstrapping.

## Endpoint

`GET /api/seo/regions/:regionId/hotels?page=1&pageSize=20`

- Required: `regionId` (number, from your region page URL)
- Optional: `page` (default `1`)
- Optional: `pageSize` (default `20`, max `100`)
- Optional header: `Accept-Language` (for localized region/country names, fallback is English)

## Example Request

```ts
const regionId = 10949;
const page = 1;
const pageSize = 20;

const response = await fetch(
  `/api/seo/regions/${regionId}/hotels?page=${page}&pageSize=${pageSize}`,
  {
    method: "GET",
    headers: {
      "Accept-Language": "en-US,en;q=0.9",
    },
  },
);

if (!response.ok) {
  throw new Error(`SEO hotels request failed: ${response.status}`);
}

const data = await response.json();
```

## Response Shape

```ts
type SeoRegionHotelsResponse = {
  region: {
    regionId: number;
    regionNameLocalized: string;
    countryNameLocalized: string;
    canonicalCountrySegment: string;
    canonicalRegionSegment: string;
    canonicalPath: string; // e.g. /country/israel/tel-aviv/10949
  };
  total: number;
  pagination: {
    page: number;
    pageSize: number;
    totalPages: number;
  };
  hotels: Array<{
    id: string;
    hid: number;
    name: string;
    kind?: string;
    starRating: number;
    address: string;
    images: string[];
    features: string[];
    hotelPath: string; // e.g. /hotels/hotel-name-12345
  }>;
};
```

## Error Handling

- `400`: invalid `regionId`, `page`, or `pageSize`
- `404`: region not found
- `503`: temporary upstream unavailability (check `Retry-After` header)
- `500`: server error

## Notes For Frontend

- Only `regionId` is required for querying.
- This response intentionally has no availability fields (no price, meal, cancellation, room data).
- Use `hotelPath` directly when linking hotel detail pages.
