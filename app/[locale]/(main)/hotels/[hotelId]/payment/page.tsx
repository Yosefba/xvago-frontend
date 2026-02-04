'use client'

import { Suspense } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { useRouter } from '@/i18n/routing'
import { useTranslations } from 'next-intl'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { useBooking } from '@/hooks/useBooking'
import { PaymentForm } from '@/components/PaymentForm'
import { parseHotelSlug } from '@/lib/search/hotel-slug'

/**
 * PaymentPage handles the payment flow for hotel bookings.
 * Route: /[locale]/hotels/[hotelId]/payment?rateHash=...
 * Example: /en/hotels/12345/payment?rateHash=abc123
 *
 * The rateHash contains all booking details (dates, occupancy, room, price).
 * No need for SearchContext - payment page is fully shareable via URL.
 */
function PaymentPageContent() {
  const t = useTranslations('pages.payment.missingRate')
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()

  const hotelSlug = params?.hotelId as string
  const { id: hotelIdStr } = parseHotelSlug(hotelSlug)
  const expectedHid = hotelIdStr ? parseInt(hotelIdStr, 10) : 0
  const rateHash = searchParams?.get('rateHash')

  const { prebook, createBooking } = useBooking()

  // Navigate back to hotel detail page
  const handleBack = () => {
    router.push(`/hotels/${hotelSlug}`)
  }

  // Navigate to booking confirmation page on success
  const handleSuccess = (bookingReference: string) => {
    router.push(`/booking/${bookingReference}`)
  }

  // Validation - only rateHash is required
  if (!rateHash) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="bg-card text-card-foreground rounded-xl border shadow-sm">
          <div className="px-6 py-10 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/10 text-amber-500">
              <AlertTriangle className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-semibold">{t('title')}</h2>
            <p className="text-muted-foreground mt-2 text-sm">{t('description')}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 overflow-auto">
      <div className="mx-auto w-full max-w-7xl px-0 py-0 sm:px-6 md:px-4 md:py-6">
        <PaymentForm
          rateHash={rateHash}
          expectedHid={expectedHid}
          onBack={handleBack}
          onSuccess={handleSuccess}
          prebook={prebook}
          createBooking={createBooking}
        />
      </div>
    </div>
  )
}

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" aria-hidden="true" />
        </div>
      }
    >
      <PaymentPageContent />
    </Suspense>
  )
}
