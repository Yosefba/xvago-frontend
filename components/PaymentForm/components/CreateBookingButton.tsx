'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2 } from 'lucide-react'

interface CreateBookingButtonProps {
  isCreating: boolean
  error: string | null
  isFormValid: boolean
  onCreateBooking: () => void
  onBack: () => void
}

/**
 * Component for creating a booking and initializing payment
 */
export const CreateBookingButton: React.FC<CreateBookingButtonProps> = ({
  isCreating,
  error,
  isFormValid,
  onCreateBooking,
  onBack,
}) => {
  return (
    <>
      {error && (
        <Alert variant="destructive" className="mb-3">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {error ? (
        <div className="flex gap-3">
          <Button onClick={onBack} variant="outline" size="lg" className="w-1/2">
            Go Back
          </Button>
          <Button onClick={onCreateBooking} size="lg" className="w-1/2">
            Try Again
          </Button>
        </div>
      ) : (
        <Button
          onClick={onCreateBooking}
          size="lg"
          className="w-full"
          disabled={isCreating || !isFormValid}
        >
          {isCreating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating Booking...
            </>
          ) : (
            'Continue to Payment'
          )}
        </Button>
      )}
    </>
  )
}
