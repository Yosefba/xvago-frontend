'use client'

import dynamic from 'next/dynamic'
import { Loader2 } from 'lucide-react'

const CSRDestinationPageContent = dynamic(() => import('./CSRDestinationPageContent'), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[50vh] w-full items-center justify-center">
      <Loader2 className="text-primary h-8 w-8 animate-spin" />
    </div>
  ),
})

/**
 * CSR Destination Search Page
 * Client-side rendered page for interactive searches from SearchPreviewWidget
 * No server-side data fetching - all data loaded via React Query
 */
export default function CSRDestinationSearchPage() {
  return <CSRDestinationPageContent />
}
