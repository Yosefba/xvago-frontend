import { notFound } from 'next/navigation'
import { RequireAuth } from '@/components/Auth/RequireAuth'
import { SavedCollectionPage } from '@/components/SavedCollectionPage'
import { SavedPageSkeleton } from '@/components/SavedPageSkeleton'

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ collectionId: string }>
}) {
  if (process.env.NEXT_PUBLIC_SAVED_ITEMS_ENABLED !== 'true') {
    notFound()
  }

  const { collectionId } = await params

  return (
    <RequireAuth nextPath={`/saved/collections/${collectionId}`} fallback={<SavedPageSkeleton />}>
      <SavedCollectionPage collectionId={collectionId} />
    </RequireAuth>
  )
}
