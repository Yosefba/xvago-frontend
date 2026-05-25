import { useState, useEffect, useCallback } from 'react'
import { HttpError } from '@/lib/api/client'
import {
  type HotelIdentifier,
  PrebookResponse,
  PrebookInfoResponse,
  prebookInfo as prebookInfoApi,
} from '@/lib/api/bookings'

interface UsePrebookParams {
  rateHash: string
  expectedHid: HotelIdentifier
  prebook: (hash: string, expectedHid: HotelIdentifier) => Promise<PrebookResponse>
  onExpired?: () => void
  onMismatch?: (message: string) => void
}

interface UsePrebookReturn {
  hotelInfo: PrebookInfoResponse | null
  prebookData: PrebookResponse | null
  isHotelInfoLoading: boolean
  isPrebookLoading: boolean
  error: string | null
  errorCode: 'RATE_EXPIRED' | 'HID_MISMATCH' | 'HOTEL_NOT_FOUND' | null
}

/**
 * Custom hook to handle the prebook process with parallel API calls
 *
 * Calls two endpoints in parallel:
 * - /prebook-info: Fast (~20ms) - returns hotel info immediately
 * - /prebook: Slow (20-30s) - returns rate details after validation
 */
export const usePrebook = ({
  rateHash,
  expectedHid,
  prebook,
  onExpired,
  onMismatch,
}: UsePrebookParams): UsePrebookReturn => {
  const [hotelInfo, setHotelInfo] = useState<PrebookInfoResponse | null>(null)
  const [prebookData, setPrebookData] = useState<PrebookResponse | null>(null)
  const [isHotelInfoLoading, setIsHotelInfoLoading] = useState(true)
  const [isPrebookLoading, setIsPrebookLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [errorCode, setErrorCode] = useState<UsePrebookReturn['errorCode']>(null)

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof HttpError) {
        const data = err.data as { code?: string; message?: string } | undefined

        if (err.status === 410 || data?.code === 'RATE_EXPIRED') {
          setErrorCode('RATE_EXPIRED')
          setError('Session expired. Please search again.')
          onExpired?.()
          return
        }

        if (err.status === 400 && data?.code === 'HID_MISMATCH') {
          setErrorCode('HID_MISMATCH')
          setError(data.message ?? 'Invalid rate for this hotel')
          onMismatch?.(data.message ?? 'Invalid rate for this hotel')
          return
        }

        if (err.status === 404) {
          setErrorCode('HOTEL_NOT_FOUND')
          setError('Hotel not found')
          return
        }
      }

      const errorMessage = err instanceof Error ? err.message : 'Failed to load booking details'
      setError(errorMessage)
    },
    [onExpired, onMismatch]
  )

  useEffect(() => {
    const controller = new AbortController()

    const fetchData = async () => {
      setIsHotelInfoLoading(true)
      setIsPrebookLoading(true)
      setError(null)
      setErrorCode(null)
      setHotelInfo(null)
      setPrebookData(null)

      // Fire both requests in parallel
      const prebookInfoPromise = prebookInfoApi({
        hash: rateHash,
        expectedHid,
      })
        .then(info => {
          if (!controller.signal.aborted) {
            setHotelInfo(info)
            setIsHotelInfoLoading(false)
          }
          return info
        })
        .catch(err => {
          if (!controller.signal.aborted) {
            setIsHotelInfoLoading(false)
            handleError(err)
          }
          throw err
        })

      const prebookPromise = prebook(rateHash, expectedHid)
        .then(data => {
          if (!controller.signal.aborted) {
            setPrebookData(data)
            setIsPrebookLoading(false)
          }
          return data
        })
        .catch(err => {
          if (!controller.signal.aborted) {
            setIsPrebookLoading(false)
            // Only set error if hotelInfo also failed or hasn't succeeded yet
            if (!hotelInfo) {
              handleError(err)
            }
          }
          throw err
        })

      // Wait for both to settle (don't fail fast)
      await Promise.allSettled([prebookInfoPromise, prebookPromise])
    }

    fetchData()

    return () => {
      controller.abort()
    }
  }, [rateHash, expectedHid, prebook, handleError])

  return {
    hotelInfo,
    prebookData,
    isHotelInfoLoading,
    isPrebookLoading,
    error,
    errorCode,
  }
}
