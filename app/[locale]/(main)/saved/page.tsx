import { notFound } from 'next/navigation'
import { RequireAuth } from '@/components/Auth/RequireAuth'
import { SavedItemsPage } from '@/components/SavedItemsPage'
import { SavedPageSkeleton } from '@/components/SavedPageSkeleton'

export default function SavedPage() {
  if (process.env.NEXT_PUBLIC_SAVED_ITEMS_ENABLED !== 'true') {
    notFound()
  }

  return (
    <RequireAuth nextPath="/saved" fallback={<SavedPageSkeleton />}>
      <SavedItemsPage />
    </RequireAuth>
  )
}
