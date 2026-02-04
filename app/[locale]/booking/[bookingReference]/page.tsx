'use client'

import dynamic from 'next/dynamic'
import { Loader2 } from 'lucide-react'

const BookingConfirmationContent = dynamic(() => import('./BookingConfirmationContent'), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Loader2 className="text-muted-foreground h-8 w-8 animate-spin" aria-hidden="true" />
    </div>
  ),
})

export default function BookingConfirmationPage() {
  return <BookingConfirmationContent />
}
