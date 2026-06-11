'use client'

import React from 'react'
import { ArrowLeft, Loader2, Pencil, Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SavedPlaceCard } from '@/components/SavedPlaceCard'
import { useSavedItems } from '@/contexts/SavedItemsContext'
import { Link, useRouter } from '@/i18n/routing'
import { HttpError } from '@/lib/api/client'
import type { SavedItem } from '@/lib/api/saved'

const COLLECTION_NAME_INPUT_ID = 'saved-collection-rename'
const PAGE_SIZE = 24

export function SavedCollectionPage({ collectionId }: { collectionId: string }) {
  const t = useTranslations('saved')
  const router = useRouter()
  const {
    collections,
    loadCollections,
    loadItems,
    renameCollection,
    deleteCollection,
    removeItemFromCollection,
  } = useSavedItems()
  const [items, setItems] = React.useState<SavedItem[]>([])
  const [page, setPage] = React.useState(1)
  const [pagination, setPagination] = React.useState<{
    page: number
    pageSize: number
    totalItems: number
    totalPages: number
    hasNextPage: boolean
    hasPreviousPage: boolean
  } | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [notFound, setNotFound] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [renameOpen, setRenameOpen] = React.useState(false)
  const [deleteOpen, setDeleteOpen] = React.useState(false)
  const [draftName, setDraftName] = React.useState('')
  const collection = collections.find(item => item.id === collectionId)

  const reload = React.useCallback(
    async (nextPage: number) => {
      setLoading(true)
      setError(null)
      setNotFound(false)
      try {
        const availableCollections = await loadCollections()
        const exists = availableCollections.some(item => item.id === collectionId)
        if (!exists) {
          setNotFound(true)
          setItems([])
          setPagination(null)
          return
        }

        const result = await loadItems({ collectionId, page: nextPage, pageSize: PAGE_SIZE })
        setItems(result.items)
        setPagination(result.pagination)
      } catch (loadError) {
        if (loadError instanceof HttpError && loadError.status === 404) {
          setNotFound(true)
          setItems([])
          setPagination(null)
          return
        }
        setError(loadError instanceof Error ? loadError.message : t('errors.loadCollection'))
      } finally {
        setLoading(false)
      }
    },
    [collectionId, loadCollections, loadItems, t]
  )

  React.useEffect(() => {
    void reload(page)
  }, [page, reload])

  const rename = async () => {
    const name = draftName.trim()
    if (!name || !collection) return
    await renameCollection(collection.id, name)
    setRenameOpen(false)
  }

  const removeCollection = async () => {
    await deleteCollection(collectionId)
    router.replace('/saved')
  }

  const removeMembership = async (item: SavedItem) => {
    await removeItemFromCollection(collectionId, item.id)
    setItems(current => current.filter(entry => entry.id !== item.id))
    await reload(page)
  }

  if (loading && items.length === 0 && !error && !notFound) {
    return (
      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="text-muted-foreground flex min-h-64 flex-1 items-center justify-center gap-2">
          <Loader2 className="size-4 animate-spin" />
          <span className="text-sm">{t('loading')}</span>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-0 flex-1 overflow-y-auto">
        <div
          className="flex min-h-64 flex-1 flex-col items-center justify-center px-4 text-center"
          role="alert"
        >
          <p className="text-destructive text-sm">{error}</p>
          <Button
            type="button"
            className="mt-4"
            variant="outline"
            onClick={() => void reload(page)}
          >
            {t('errors.retry')}
          </Button>
        </div>
      </main>
    )
  }

  if (notFound || !collection) {
    return (
      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex min-h-64 flex-1 flex-col items-center justify-center px-4 text-center">
          <h1 className="text-sm font-semibold">{t('collectionNotFound')}</h1>
          <Button asChild variant="outline" className="mt-4">
            <Link href="/saved">{t('backToSaved')}</Link>
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8 md:py-12">
        <Link
          href="/saved"
          className="text-muted-foreground hover:text-foreground inline-flex cursor-pointer items-center gap-2 text-sm transition-colors"
        >
          <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
          {t('backToSaved')}
        </Link>

        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-foreground text-2xl font-semibold md:text-3xl">
              {collection.name}
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {t('collectionCount', { count: collection.itemCount })}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => {
                setDraftName(collection.name)
                setRenameOpen(true)
              }}
              aria-label={t('renameCollection')}
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setDeleteOpen(true)}
              aria-label={t('deleteCollection')}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="flex min-h-56 flex-col items-center justify-center text-center">
            <p className="text-sm font-semibold">{t('emptyCollectionTitle')}</p>
            <p className="text-muted-foreground mt-1 text-sm">{t('emptyCollectionDescription')}</p>
            <Button type="button" className="mt-4" asChild>
              <Link href="/saved?tab=places">{t('viewSavedPlaces')}</Link>
            </Button>
          </div>
        ) : (
          <div className="relative mt-8">
            {loading ? (
              <div className="bg-background/60 absolute inset-0 z-10 flex items-center justify-center rounded-md">
                <Loader2 className="text-muted-foreground size-5 animate-spin" />
              </div>
            ) : null}
            <div className={loading ? 'pointer-events-none opacity-60' : undefined}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map(item => (
                  <SavedPlaceCard
                    key={item.id}
                    item={item}
                    onRemove={removeMembership}
                    removeLabel={t('removeFromCollection')}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {pagination && pagination.totalPages > 1 ? (
          <div className="mt-8 flex items-center justify-between gap-3 border-t pt-4">
            <p className="text-muted-foreground text-sm tabular-nums">
              {t('pageStatus', {
                page: pagination.page,
                totalPages: pagination.totalPages,
              })}
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!pagination.hasPreviousPage || loading}
                onClick={() => setPage(current => Math.max(1, current - 1))}
              >
                {t('previousPage')}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!pagination.hasNextPage || loading}
                onClick={() => setPage(current => current + 1)}
              >
                {t('nextPage')}
              </Button>
            </div>
          </div>
        ) : null}
      </div>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('renameCollection')}</DialogTitle>
            <DialogDescription>{t('collectionDialogDescription')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor={COLLECTION_NAME_INPUT_ID}>{t('collectionNameLabel')}</Label>
            <Input
              id={COLLECTION_NAME_INPUT_ID}
              name="collectionName"
              value={draftName}
              onChange={event => setDraftName(event.target.value)}
              placeholder={t('collectionNamePlaceholder')}
              maxLength={100}
              autoComplete="off"
              spellCheck={false}
              onKeyDown={event => event.key === 'Enter' && void rename()}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setRenameOpen(false)}>
              {t('cancel')}
            </Button>
            <Button type="button" onClick={() => void rename()} disabled={!draftName.trim()}>
              {t('confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('deleteCollection')}</AlertDialogTitle>
            <AlertDialogDescription>{t('deleteCollectionDescription')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void removeCollection()}>
              {t('deleteConfirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
}
