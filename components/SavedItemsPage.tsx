'use client'

import React from 'react'
import { Bookmark, FolderPlus, Loader2, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { SavedPlaceCard } from '@/components/SavedPlaceCard'
import { useSavedItems } from '@/contexts/SavedItemsContext'
import { Link, usePathname, useRouter } from '@/i18n/routing'
import type { SavedCollection, SavedItem, SavedItemKind } from '@/lib/api/saved'

type SavedTab = 'collections' | 'places'
type SavedFilterKind = 'all' | SavedItemKind

const COLLECTION_NAME_INPUT_ID = 'saved-collection-name'

function parseSavedTab(value: string | null): SavedTab {
  return value === 'places' ? 'places' : 'collections'
}

function parseSavedKind(value: string | null): SavedFilterKind {
  if (value === 'stay' || value === 'attraction') return value
  return 'all'
}

function parsePage(value: string | null): number {
  const parsed = Number.parseInt(value ?? '1', 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
}

function CollectionMosaic({ collection }: { collection: SavedCollection }) {
  const images = collection.coverImages.slice(0, 4)

  return (
    <div className="bg-muted grid aspect-square grid-cols-2 grid-rows-2 gap-1 overflow-hidden rounded-md transition-transform duration-300 group-hover/link:scale-[1.02]">
      {[0, 1, 2, 3].map(index => {
        const image = images[index]
        return image ? (
          <div
            key={`${collection.id}-cover-${index}`}
            className="bg-cover bg-center"
            style={{ backgroundImage: `url("${image}")` }}
            role="presentation"
          />
        ) : (
          <div key={`${collection.id}-empty-${index}`} className="bg-muted-foreground/10" />
        )
      })}
    </div>
  )
}

function CollectionCard({
  collection,
  onRename,
  onDelete,
}: {
  collection: SavedCollection
  onRename: (collection: SavedCollection) => void
  onDelete: (collection: SavedCollection) => void
}) {
  const t = useTranslations('saved')

  return (
    <article className="group min-w-0">
      <div className="relative">
        <Link
          href={`/saved/collections/${collection.id}`}
          className="group/link block cursor-pointer"
        >
          <CollectionMosaic collection={collection} />
          <div className="mt-2 min-w-0">
            <p className="text-foreground truncate text-sm font-semibold">{collection.name}</p>
            <p className="text-muted-foreground text-xs">
              {t('collectionCount', { count: collection.itemCount })}
            </p>
          </div>
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="absolute end-2 top-2 z-10 size-8 rounded-full opacity-100 shadow-sm md:opacity-0 md:group-hover:opacity-100"
              aria-label={t('collectionActions')}
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onRename(collection)}>
              <Pencil className="size-4" />
              {t('renameCollection')}
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => onDelete(collection)}>
              <Trash2 className="size-4" />
              {t('deleteCollection')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </article>
  )
}

export function SavedItemsPage() {
  const t = useTranslations('saved')
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const {
    enabled,
    collections,
    collectionsLoading,
    loadCollections,
    loadItems,
    createCollection,
    renameCollection,
    deleteCollection,
    unsaveItem,
    openCollectionPicker,
  } = useSavedItems()

  const activeTab = parseSavedTab(searchParams.get('tab'))
  const kind = parseSavedKind(searchParams.get('kind'))
  const page = parsePage(searchParams.get('page'))

  const [items, setItems] = React.useState<SavedItem[]>([])
  const [totalPlaces, setTotalPlaces] = React.useState(0)
  const [pagination, setPagination] = React.useState<{
    page: number
    pageSize: number
    totalItems: number
    totalPages: number
    hasNextPage: boolean
    hasPreviousPage: boolean
  } | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [renameTarget, setRenameTarget] = React.useState<SavedCollection | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<SavedCollection | null>(null)
  const [draftName, setDraftName] = React.useState('')

  const updateSearchParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString())
      for (const [key, value] of Object.entries(updates)) {
        if (value === null) params.delete(key)
        else params.set(key, value)
      }
      const query = params.toString()
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
    },
    [pathname, router, searchParams]
  )

  const reloadPlaces = React.useCallback(
    async (nextPage: number) => {
      if (!enabled) return
      setLoading(true)
      setError(null)
      try {
        const result = await loadItems({
          kind: kind === 'all' ? undefined : kind,
          page: nextPage,
          pageSize: 24,
        })
        setItems(result.items)
        setPagination(result.pagination)
        if (kind === 'all') setTotalPlaces(result.pagination.totalItems)
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : t('errors.load'))
      } finally {
        setLoading(false)
      }
    },
    [enabled, kind, loadItems, t]
  )

  React.useEffect(() => {
    if (!enabled) return
    void loadCollections()
  }, [enabled, loadCollections])

  React.useEffect(() => {
    if (!enabled) return
    void loadItems({ page: 1, pageSize: 1 })
      .then(result => setTotalPlaces(result.pagination.totalItems))
      .catch(() => {})
  }, [enabled, loadItems])

  React.useEffect(() => {
    if (!enabled || activeTab !== 'places') return
    void reloadPlaces(page)
  }, [activeTab, enabled, kind, page, reloadPlaces])

  const saveCollectionName = async () => {
    const name = draftName.trim()
    if (!name) return
    if (renameTarget) {
      await renameCollection(renameTarget.id, name)
      setRenameTarget(null)
    } else {
      await createCollection(name)
      setCreateOpen(false)
    }
    setDraftName('')
  }

  const removeCollection = async () => {
    if (!deleteTarget) return
    await deleteCollection(deleteTarget.id)
    setDeleteTarget(null)
  }

  const removeSavedItem = async (item: SavedItem) => {
    await unsaveItem(item.id)
    setTotalPlaces(current => Math.max(0, current - 1))
    await reloadPlaces(page)
  }

  const openCreateCollection = () => {
    setDraftName('')
    setCreateOpen(true)
  }

  const showPlacesLoading = loading && items.length === 0

  return (
    <main className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8 md:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-foreground text-2xl font-semibold md:text-3xl">{t('title')}</h1>
            <p className="text-muted-foreground mt-1 text-sm">{t('description')}</p>
          </div>
          {activeTab === 'collections' ? (
            <Button type="button" className="gap-2" onClick={openCreateCollection}>
              <FolderPlus className="size-4" />
              {t('create')}
            </Button>
          ) : null}
        </div>

        <Tabs
          value={activeTab}
          onValueChange={value => {
            const nextTab = value as SavedTab
            updateSearchParams({
              tab: nextTab === 'collections' ? null : nextTab,
              kind: nextTab === 'places' ? (kind === 'all' ? null : kind) : null,
              page: null,
            })
          }}
          className="mt-7"
        >
          <TabsList className="h-auto justify-start rounded-none border-b bg-transparent p-0">
            <TabsTrigger
              value="collections"
              className="data-[state=active]:border-foreground cursor-pointer rounded-none border-b-2 border-transparent px-3 py-2 data-[state=active]:bg-transparent"
            >
              {t('tabs.collections')} {collections.length}
            </TabsTrigger>
            <TabsTrigger
              value="places"
              className="data-[state=active]:border-foreground cursor-pointer rounded-none border-b-2 border-transparent px-3 py-2 data-[state=active]:bg-transparent"
            >
              {t('tabs.places')} {totalPlaces}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="collections" className="mt-8">
            {collectionsLoading ? (
              <div className="text-muted-foreground flex min-h-48 items-center justify-center gap-2">
                <Loader2 className="size-4 animate-spin" />
                <span className="text-sm">{t('loadingCollections')}</span>
              </div>
            ) : collections.length === 0 ? (
              <div className="flex min-h-56 flex-col items-center justify-center text-center">
                <FolderPlus className="text-muted-foreground mb-3 size-7" aria-hidden="true" />
                <p className="text-sm font-semibold">{t('emptyCollectionsTitle')}</p>
                <p className="text-muted-foreground mt-1 max-w-sm text-sm">
                  {t('emptyCollectionsDescription')}
                </p>
                <Button type="button" className="mt-4 gap-2" onClick={openCreateCollection}>
                  <FolderPlus className="size-4" />
                  {t('create')}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {collections.map(collection => (
                  <CollectionCard
                    key={collection.id}
                    collection={collection}
                    onRename={target => {
                      setRenameTarget(target)
                      setDraftName(target.name)
                    }}
                    onDelete={setDeleteTarget}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="places" className="mt-6">
            <Tabs
              value={kind}
              onValueChange={value => {
                const nextKind = value as SavedFilterKind
                updateSearchParams({
                  tab: 'places',
                  kind: nextKind === 'all' ? null : nextKind,
                  page: null,
                })
              }}
            >
              <TabsList>
                <TabsTrigger value="all" className="cursor-pointer">
                  {t('filters.all')}
                </TabsTrigger>
                <TabsTrigger value="stay" className="cursor-pointer">
                  {t('filters.stays')}
                </TabsTrigger>
                <TabsTrigger value="attraction" className="cursor-pointer">
                  {t('filters.attractions')}
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {showPlacesLoading ? (
              <div className="text-muted-foreground flex min-h-48 items-center justify-center gap-2">
                <Loader2 className="size-4 animate-spin" />
                <span className="text-sm">{t('loading')}</span>
              </div>
            ) : error ? (
              <div className="mt-8 flex flex-col items-center gap-3 text-center" role="alert">
                <p className="text-destructive text-sm">{error}</p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void reloadPlaces(page)}
                >
                  {t('errors.retry')}
                </Button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex min-h-56 flex-col items-center justify-center text-center">
                <Bookmark className="text-muted-foreground mb-3 size-7" aria-hidden="true" />
                <p className="text-sm font-semibold">{t('emptyTitle')}</p>
                <p className="text-muted-foreground mt-1 max-w-sm text-sm">
                  {t('emptyDescription')}
                </p>
                <Button type="button" className="mt-4" asChild>
                  <Link href="/">{t('startExploring')}</Link>
                </Button>
              </div>
            ) : (
              <div className="relative mt-6">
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
                        onAddToCollection={openCollectionPicker}
                        onRemove={removeSavedItem}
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
                    onClick={() => {
                      const nextPage = Math.max(1, page - 1)
                      updateSearchParams({
                        tab: 'places',
                        kind: kind === 'all' ? null : kind,
                        page: nextPage === 1 ? null : String(nextPage),
                      })
                    }}
                  >
                    {t('previousPage')}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasNextPage || loading}
                    onClick={() => {
                      const nextPage = page + 1
                      updateSearchParams({
                        tab: 'places',
                        kind: kind === 'all' ? null : kind,
                        page: String(nextPage),
                      })
                    }}
                  >
                    {t('nextPage')}
                  </Button>
                </div>
              </div>
            ) : null}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog
        open={createOpen || Boolean(renameTarget)}
        onOpenChange={open => {
          if (!open) {
            setCreateOpen(false)
            setRenameTarget(null)
            setDraftName('')
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {renameTarget ? t('renameCollection') : t('createCollection')}
            </DialogTitle>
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
              onKeyDown={event => event.key === 'Enter' && void saveCollectionName()}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setCreateOpen(false)
                setRenameTarget(null)
                setDraftName('')
              }}
            >
              {t('cancel')}
            </Button>
            <Button
              type="button"
              onClick={() => void saveCollectionName()}
              disabled={!draftName.trim()}
            >
              {t('confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={open => !open && setDeleteTarget(null)}
      >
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
