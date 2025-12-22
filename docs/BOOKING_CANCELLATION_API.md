# Booking Cancellation API - Frontend Integration Guide

## Endpoint

```
POST /api/booking/:bookingReference/cancel
```

## Request

**URL Parameter:**

- `bookingReference` - The booking reference (e.g., "BK-ABC123456789")

**Headers:**

- `Authorization: Bearer <token>` (optional - for authenticated users)

**Body:** None required

## Response

### Success (200 OK)

```json
{
  "success": true,
  "bookingReference": "BK-ABC123456789",
  "status": "cancelled",
  "refund": {
    "amount": "250.00",
    "currency": "USD",
    "status": "processed"
  },
  "message": "Booking cancelled successfully. Refund will appear in 5-10 business days."
}
```

### Error Responses

| Status | Error                                               | When                            |
| ------ | --------------------------------------------------- | ------------------------------- |
| 400    | "Only confirmed bookings can be cancelled"          | Booking not in confirmed status |
| 400    | "This booking does not have free cancellation"      | No `freeCancellationBefore` set |
| 400    | "Free cancellation deadline has passed"             | Past the cancellation deadline  |
| 400    | "Cannot cancel booking - stay has already started"  | Check-in date has passed        |
| 403    | "You do not have permission to cancel this booking" | User doesn't own the booking    |
| 404    | "Booking not found"                                 | Invalid booking reference       |
| 500    | "Failed to cancel booking"                          | Server or API error             |

## UI Guidelines

### Show Cancel Button When:

```javascript
const canCancel = booking => {
  return (
    booking.status === 'confirmed' &&
    booking.freeCancellationBefore &&
    new Date(booking.freeCancellationBefore) > new Date() &&
    new Date(booking.checkIn) > new Date()
  )
}
```

### Display Cancellation Policy:

```javascript
// Show this info near the cancel button
if (booking.freeCancellationBefore) {
  const deadline = new Date(booking.freeCancellationBefore)
  return `Free cancellation until ${deadline.toLocaleDateString()}`
}
```

### Example Integration

```javascript
const cancelBooking = async bookingReference => {
  // Show confirmation dialog first
  if (!confirm('Are you sure you want to cancel this booking?')) {
    return
  }

  try {
    const response = await fetch(`/api/booking/${bookingReference}/cancel`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${userToken}`, // if authenticated
      },
    })

    const data = await response.json()

    if (!response.ok) {
      // Show error message to user
      alert(data.error || 'Failed to cancel booking')
      return
    }

    // Show success message with refund details
    alert(
      `Booking cancelled successfully!\n` +
        `Refund: ${data.refund.amount} ${data.refund.currency}\n` +
        `${data.message}`
    )

    // Refresh booking list or redirect
    window.location.href = '/my-bookings'
  } catch (error) {
    alert('Failed to cancel booking. Please contact support.')
  }
}
```

## Critical Implementation Notes

### ⚠️ Security & Financial Safety

1. **Order of Operations (CRITICAL):**
   - ✅ Backend validates requirements
   - ✅ Backend cancels with RateHawk **FIRST**
   - ✅ Only if RateHawk succeeds → Update DB + Refund customer
   - ⚠️ **Never refund customer before provider confirms cancellation**

2. **Amount Protection:**
   - Backend uses `booking.totalAmount` from database (what customer paid you)
   - **Never exposes RateHawk's amounts** (protects your margin)
   - Refund amount is always based on your pricing

3. **Refund Status:**
   - `"processed"` - Refund issued successfully
   - `"pending_manual_review"` - Stripe failed, needs manual intervention
   - `"not_applicable"` - No payment to refund

### UI Best Practices

- **Always show confirmation dialog** before cancellation
- Display the `freeCancellationBefore` date prominently
- Show cancellation policies array for transparency
- Disable cancel button when outside free cancellation period
- Show appropriate loading states (cancellation takes a few seconds)

### Error Handling

- Handle network errors gracefully
- Show user-friendly error messages
- For 500 errors, ask user to contact support
- Don't retry automatically (cancellation is sensitive)

## Production Recommendations

### TODO: Manual Refund Queue

The current implementation logs failed Stripe refunds but doesn't have a recovery mechanism. You should implement:

```javascript
// Create a table for failed refunds
CREATE TABLE pending_refunds (
  id SERIAL PRIMARY KEY,
  booking_reference VARCHAR(255) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  payment_intent_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP,
  resolved_by VARCHAR(255),
  notes TEXT
);
```

Add this to the controller when Stripe refund fails:

```typescript
// In the catch block for Stripe errors
await AppDataSource.query(
  `INSERT INTO pending_refunds (booking_reference, amount, currency, payment_intent_id)
   VALUES ($1, $2, $3, $4)`,
  [booking.bookingReference, customerPaidAmount, currency, booking.paymentIntentId]
)

// Send alert (email, Slack, PagerDuty, etc.)
await alertFinanceTeam({
  type: 'REFUND_FAILED',
  booking: booking.bookingReference,
  amount: customerPaidAmount,
  currency: currency,
})
```

### Monitoring & Alerts

Set up monitoring for:

1. **Failed cancellations** - Track when RateHawk cancellation fails
2. **Failed refunds** - Alert immediately when Stripe refund fails
3. **Cancellation rate** - Monitor for unusual patterns
4. **Time to process** - Track API response times

### Testing Checklist

Before going to production, test:

- ✅ Happy path: Successful cancellation and refund
- ✅ RateHawk failure: Verify no refund is issued
- ✅ Stripe failure: Verify booking is cancelled but alert is sent
- ✅ Outside free cancellation window
- ✅ Already cancelled booking (idempotency)
- ✅ Wrong user trying to cancel
- ✅ Booking that has already started
