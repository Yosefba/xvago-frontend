'use client'

import React, { Suspense } from 'react'
import dynamic from 'next/dynamic'
import { Loader2 } from 'lucide-react'

// Dynamic import for PaymentPageContent
const PaymentPageContent = dynamic(() => import('./PaymentPageContent'), {
  ssr: false,
})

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
