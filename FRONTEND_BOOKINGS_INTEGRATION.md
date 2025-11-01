# Frontend Integration Guide - User Bookings

Quick guide for frontend developers to integrate the user bookings API.

## Basic Setup

### 1. API Call

```typescript
// api/bookings.ts
interface GetBookingsParams {
  filter?: 'all' | 'upcoming' | 'current' | 'past';
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: 'checkIn' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

async function getUserBookings(params: GetBookingsParams = {}) {
  const queryParams = new URLSearchParams();

  if (params.filter) queryParams.append('filter', params.filter);
  if (params.page) queryParams.append('page', params.page.toString());
  if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
  if (params.search) queryParams.append('search', params.search);
  if (params.sortBy) queryParams.append('sortBy', params.sortBy);
  if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

  const response = await fetch(
    `/api/bookings/my-bookings?${queryParams.toString()}`,
    {
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch bookings');
  }

  return response.json();
}
```

### 2. React Hook Example

```typescript
// hooks/useBookings.ts
import { useState, useEffect } from 'react';

export function useBookings(filter = 'all', page = 1) {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchBookings() {
      try {
        setLoading(true);
        const data = await getUserBookings({ filter, page, pageSize: 10 });
        setBookings(data.bookings);
        setPagination(data.pagination);
        setSummary(data.summary);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchBookings();
  }, [filter, page]);

  return { bookings, pagination, summary, loading, error };
}
```

## UI Components

### 3. Bookings List Component

```tsx
// components/BookingsList.tsx
import React, { useState } from 'react';
import { useBookings } from '../hooks/useBookings';

export function BookingsList() {
  const [filter, setFilter] = useState('upcoming');
  const [page, setPage] = useState(1);
  const { bookings, pagination, summary, loading } = useBookings(filter, page);

  if (loading) return <div>Loading bookings...</div>;

  return (
    <div>
      {/* Filter Tabs */}
      <div className="tabs">
        <button
          onClick={() => setFilter('upcoming')}
          className={filter === 'upcoming' ? 'active' : ''}
        >
          Upcoming ({summary?.upcoming || 0})
        </button>
        <button
          onClick={() => setFilter('current')}
          className={filter === 'current' ? 'active' : ''}
        >
          Current ({summary?.current || 0})
        </button>
        <button
          onClick={() => setFilter('past')}
          className={filter === 'past' ? 'active' : ''}
        >
          Past ({summary?.past || 0})
        </button>
      </div>

      {/* Bookings List */}
      <div className="bookings-grid">
        {bookings.map(booking => (
          <BookingCard key={booking.bookingReference} booking={booking} />
        ))}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <Pagination
          current={pagination.page}
          total={pagination.totalPages}
          onChange={setPage}
        />
      )}
    </div>
  );
}
```

### 4. Booking Card Component

```tsx
// components/BookingCard.tsx
export function BookingCard({ booking }) {
  return (
    <div className="booking-card">
      {/* Hotel Image */}
      <img
        src={booking.hotel.images[0] || '/placeholder.jpg'}
        alt={booking.hotel.name}
        className="hotel-image"
      />

      {/* Hotel Info */}
      <div className="hotel-info">
        <h3>{booking.hotel.name}</h3>
        <div className="rating">
          {'⭐'.repeat(booking.hotel.starRating)}
        </div>
        <p className="address">{booking.hotel.address}</p>
      </div>

      {/* Booking Details */}
      <div className="booking-details">
        <div className="dates">
          <span>Check-in: {formatDate(booking.checkIn)}</span>
          <span>Check-out: {formatDate(booking.checkOut)}</span>
        </div>

        <div className="room-info">
          <p>{booking.room.name}</p>
          {booking.room.mealPlan && <p className="meal">{booking.room.mealPlan}</p>}
        </div>

        <div className="stay-summary">
          <span>{booking.numberOfNights} nights</span>
          <span>{booking.numberOfRooms} room(s)</span>
          <span>{booking.numberOfGuests} guest(s)</span>
        </div>
      </div>

      {/* Status Badge */}
      <StatusBadge booking={booking} />

      {/* Price */}
      <div className="price">
        <span className="amount">{booking.totalAmount} {booking.currency}</span>
      </div>

      {/* Actions */}
      <div className="actions">
        {booking.actions.canCancel && (
          <CancellationButton booking={booking} />
        )}
        {booking.actions.canDownloadReceipt && (
          <button>Download Receipt</button>
        )}
        <button>Contact Support</button>
      </div>

      {/* Booking Reference */}
      <div className="reference">
        Booking: {booking.bookingReference}
      </div>
    </div>
  );
}
```

### 5. Status Badge Component

```tsx
// components/StatusBadge.tsx
export function StatusBadge({ booking }) {
  // Determine badge style and text based on booking status
  const getBadgeProps = () => {
    if (booking.isCurrent) {
      return {
        color: 'blue',
        text: 'Currently Staying',
        icon: '🏨'
      };
    }

    if (booking.isPast) {
      return {
        color: 'gray',
        text: 'Completed',
        icon: '✓'
      };
    }

    // Upcoming booking
    if (booking.daysUntilCheckIn !== null) {
      if (booking.daysUntilCheckIn === 0) {
        return {
          color: 'green',
          text: 'Check-in Today!',
          icon: '🎉'
        };
      }
      if (booking.daysUntilCheckIn <= 7) {
        return {
          color: 'orange',
          text: `${booking.daysUntilCheckIn} days away`,
          icon: '⏰'
        };
      }
      return {
        color: 'green',
        text: `${booking.daysUntilCheckIn} days away`,
        icon: '📅'
      };
    }

    return {
      color: 'green',
      text: 'Confirmed',
      icon: '✓'
    };
  };

  const { color, text, icon } = getBadgeProps();

  return (
    <span className={`badge badge-${color}`}>
      {icon} {text}
    </span>
  );
}
```

### 6. Cancellation Button Component

```tsx
// components/CancellationButton.tsx
export function CancellationButton({ booking }) {
  const [showModal, setShowModal] = useState(false);

  // Check if free cancellation is available
  const isFree = booking.cancellation.isCancellable;
  const cost = booking.cancellation.currentCancellationCost;
  const daysLeft = booking.cancellation.daysUntilDeadline;

  // Determine button style
  const getButtonStyle = () => {
    if (isFree && daysLeft && daysLeft <= 3) {
      return 'warning'; // Yellow/orange - deadline approaching
    }
    if (isFree) {
      return 'success'; // Green - free cancellation
    }
    return 'danger'; // Red - paid cancellation
  };

  return (
    <>
      <button
        className={`cancel-btn btn-${getButtonStyle()}`}
        onClick={() => setShowModal(true)}
      >
        {isFree ? (
          <>
            Cancel for Free
            {daysLeft && daysLeft <= 7 && (
              <span className="deadline-warning">
                ({daysLeft} days left)
              </span>
            )}
          </>
        ) : (
          <>
            Cancel ({cost} {booking.currency})
          </>
        )}
      </button>

      {showModal && (
        <CancellationModal
          booking={booking}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
```

### 7. Cancellation Modal Component

```tsx
// components/CancellationModal.tsx
export function CancellationModal({ booking, onClose }) {
  const isFree = booking.cancellation.isCancellable;
  const cost = booking.cancellation.currentCancellationCost;
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCancel = async () => {
    setIsProcessing(true);
    try {
      // TODO: Implement actual cancellation API call
      await cancelBooking(booking.bookingReference);
      // Show success message and refresh bookings
    } catch (error) {
      // Show error message
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Cancel Booking?</h2>

        <div className="booking-summary">
          <p><strong>{booking.hotel.name}</strong></p>
          <p>{formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}</p>
          <p>Booking: {booking.bookingReference}</p>
        </div>

        {isFree ? (
          <div className="cancellation-info free">
            <p>✓ Free cancellation available</p>
            <p>You will receive a full refund</p>
            {booking.cancellation.daysUntilDeadline && (
              <p className="warning">
                Free cancellation ends in {booking.cancellation.daysUntilDeadline} days
              </p>
            )}
          </div>
        ) : (
          <div className="cancellation-info paid">
            <p>⚠️ Cancellation fee applies</p>
            <p><strong>Cost: {cost} {booking.currency}</strong></p>
            <p>Refund: {parseFloat(booking.totalAmount) - parseFloat(cost)} {booking.currency}</p>
          </div>
        )}

        {/* Show cancellation policy timeline */}
        <div className="policy-timeline">
          <h4>Cancellation Policy:</h4>
          {booking.cancellation.policies.map((policy, idx) => (
            <div key={idx} className="policy-item">
              <span className="policy-period">
                {policy.startAt ? formatDate(policy.startAt) : 'Now'} -
                {policy.endAt ? formatDate(policy.endAt) : 'Check-in'}
              </span>
              <span className="policy-cost">
                {policy.amountCharge === '0.00' ? 'Free' : `${policy.amountShow} ${booking.currency}`}
              </span>
            </div>
          ))}
        </div>

        <div className="modal-actions">
          <button onClick={onClose} disabled={isProcessing}>
            Keep Booking
          </button>
          <button
            onClick={handleCancel}
            disabled={isProcessing}
            className={isFree ? 'btn-success' : 'btn-danger'}
          >
            {isProcessing ? 'Processing...' : 'Confirm Cancellation'}
          </button>
        </div>
      </div>
    </div>
  );
}
```

## Utility Functions

### 8. Helper Functions

```typescript
// utils/dateHelpers.ts
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function getDaysBetween(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}
```

```typescript
// utils/bookingHelpers.ts
export function getBookingStatusText(booking: any): string {
  if (booking.isCurrent) return 'Currently Staying';
  if (booking.isPast) return 'Completed';
  if (booking.daysUntilCheckIn === 0) return 'Check-in Today';
  if (booking.daysUntilCheckIn === 1) return 'Check-in Tomorrow';
  return `${booking.daysUntilCheckIn} days until check-in`;
}

export function shouldShowCancellationWarning(booking: any): boolean {
  return booking.cancellation.isCancellable &&
         booking.cancellation.daysUntilDeadline !== null &&
         booking.cancellation.daysUntilDeadline <= 7;
}

export function getCancellationButtonText(booking: any): string {
  const isFree = booking.cancellation.isCancellable;
  const cost = booking.cancellation.currentCancellationCost;

  if (isFree) return 'Cancel for Free';
  if (cost === '0.00') return 'Cancel Booking';
  return `Cancel (${cost} ${booking.currency})`;
}
```

## Search Implementation

### 9. Search Component

```tsx
// components/BookingsSearch.tsx
export function BookingsSearch({ onSearch }) {
  const [query, setQuery] = useState('');
  const [debouncedQuery] = useDebounce(query, 500);

  useEffect(() => {
    onSearch(debouncedQuery);
  }, [debouncedQuery, onSearch]);

  return (
    <div className="search-box">
      <input
        type="text"
        placeholder="Search by hotel name or booking reference..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {query && (
        <button onClick={() => setQuery('')}>Clear</button>
      )}
    </div>
  );
}

// Custom debounce hook
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return [debouncedValue];
}
```

## Key Points to Remember

1. **Always use computed flags** (`isActive`, `isPast`, `isCurrent`) instead of computing dates in frontend
2. **Show cancellation deadlines** when `daysUntilDeadline` is <= 7 days
3. **Use `actions.canCancel`** to enable/disable cancel buttons (respects booking status)
4. **Handle missing hotel data** gracefully with fallbacks
5. **Show summary counts** on filter tabs for better UX
6. **Implement search debouncing** to avoid excessive API calls
7. **Cache booking data** if user navigates away and returns
8. **Show loading states** during API calls
9. **Handle authentication errors** (401) by redirecting to login

## Mobile Considerations

```tsx
// Responsive booking card for mobile
<div className="booking-card-mobile">
  <div className="card-header">
    <img src={booking.hotel.images[0]} />
    <StatusBadge booking={booking} />
  </div>

  <div className="card-body">
    <h3>{booking.hotel.name}</h3>
    <div className="dates">
      {formatDate(booking.checkIn)} → {formatDate(booking.checkOut)}
    </div>
    <div className="price-mobile">
      {booking.totalAmount} {booking.currency}
    </div>
  </div>

  <div className="card-footer">
    {/* Collapsible actions */}
    <button onClick={() => toggleActions()}>Actions ▼</button>
  </div>
</div>
```

## Testing Tips

```typescript
// Mock data for testing
const mockBooking = {
  bookingReference: "BK-TEST123",
  checkIn: "2025-01-15",
  checkOut: "2025-01-20",
  isActive: true,
  isPast: false,
  isCurrent: false,
  daysUntilCheckIn: 75,
  hotel: {
    name: "Test Hotel",
    images: ["https://via.placeholder.com/400"],
    starRating: 4,
    address: "123 Test St"
  },
  // ... other fields
};
```

Happy coding! 🚀
