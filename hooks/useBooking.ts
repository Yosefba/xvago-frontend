import { useState, useCallback } from 'react'
import {
  prebook,
  createBooking,
  PrebookResponse,
  BookingResponse,
  Guest,
  type HotelIdentifier,
} from '@/lib/api/bookings'

export interface GuestData {
  holder: Guest
  email: string
  phone: string
}

/**
 * useBooking manages the hotel booking flow and Stripe payment initialization.
 * It handles:
 * - Creating a prebook with the hotel API (returns prebookId)
 * - Creating a booking with payment intent (returns clientSecret, bookingReference)
 * - Managing booking state and errors
 * - Providing reset functionality
 */
export const useBooking = () => {
  const [prebookId, setPrebookId] = useState<string | null>(null)
  const [clientSecret, setClientSecret] = useState<string>('')
  const [paymentIntentId, setPaymentIntentId] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [bookingRef, setBookingRef] = useState<string | null>(null)

  const prebookRate = useCallback(
    async (hash: string, expectedHid?: HotelIdentifier): Promise<PrebookResponse> => {
      setLoading(true)
      setError(null)
      setPrebookId(null)

      try {
        const data = await prebook({ hash, expectedHid })

        if (!data.prebookId) {
          throw new Error('Invalid prebook response: missing prebookId')
        }

        // Store the prebookId for payment initialization
        setPrebookId(data.prebookId)

        return data
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
        setError(errorMessage)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const createBookingWithPayment = useCallback(
    async (
      hash: string,
      prebookIdParam: string,
      guestData: GuestData
    ): Promise<BookingResponse> => {
      setLoading(true)
      setError(null)

      try {
        const payload = {
          hash,
          prebookId: prebookIdParam,
          holder: guestData.holder,
          email: guestData.email,
          phone: guestData.phone,
        }

        const data = await createBooking(payload)

        // Store payment data
        setClientSecret(data.clientSecret)
        setPaymentIntentId(data.id)
        setBookingRef(data.bookingReference)

        return data
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
        setError(errorMessage)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const reset = useCallback(() => {
    setPrebookId(null)
    setClientSecret('')
    setPaymentIntentId('')
    setError(null)
    setLoading(false)
    setBookingRef(null)
  }, [])

  return {
    prebookId,
    bookingRef,
    clientSecret,
    paymentIntentId,
    loading,
    error,
    prebook: prebookRate,
    createBooking: createBookingWithPayment,
    reset,
  }
}
