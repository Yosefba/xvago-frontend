'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { BookmarkCheck } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { SavedCollectionPicker } from '@/components/SavedCollectionPicker'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/authContext'
import { usePathname } from '@/i18n/routing'
import type {
  ListSavedItemsParams,
  SaveItemInput,
  SavedCollection,
  SavedItem,
  SavedItemSnapshot,
} from '@/lib/api/saved'
import { savedApi } from '@/lib/api/saved'
import {
  buildAttractionCanonicalKey,
  buildOptimisticSavedItem,
  buildStayCanonicalKey,
  removeSavedItemFromCache,
  SAVED_ITEMS_ENABLED,
  sortCollections,
  updateSavedItemCollections,
  upsertSavedItemCache,
} from '@/lib/saved/items'

type SaveToggleInput =
  | (Extract<SaveItemInput, { item: { kind: 'stay' } }> & {
      optimisticSnapshot: SavedItemSnapshot
    })
  | (Extract<SaveItemInput, { item: { kind: 'attraction' } }> & {
      optimisticSnapshot: SavedItemSnapshot
    })

interface SavedItemsContextValue {
  enabled: boolean
  collections: SavedCollection[]
  collectionsLoading: boolean
  findSavedItem: (canonicalKey: string) => SavedItem | undefined
  isPending: (canonicalKey: string) => boolean
  hydrateKeys: (keys: string[]) => Promise<void>
  loadCollections: () => Promise<SavedCollection[]>
  loadItems: (
    params?: ListSavedItemsParams,
    signal?: AbortSignal
  ) => Promise<{
    items: SavedItem[]
    pagination: {
      page: number
      pageSize: number
      totalItems: number
      totalPages: number
      hasNextPage: boolean
      hasPreviousPage: boolean
    }
  }>
  toggleSaved: (input: SaveToggleInput) => Promise<SavedItem | null>
  createCollection: (name: string, initialItemId?: string) => Promise<SavedCollection>
  renameCollection: (collectionId: string, name: string) => Promise<SavedCollection>
  deleteCollection: (collectionId: string) => Promise<void>
  addItemToCollection: (collectionId: string, itemId: string) => Promise<void>
  removeItemFromCollection: (collectionId: string, itemId: string) => Promise<void>
  unsaveItem: (itemId: string) => Promise<void>
  openCollectionPicker: (item: SavedItem) => void
}

const SavedItemsContext = createContext<SavedItemsContextValue | null>(null)

export function SavedItemsProvider({ children }: { children: React.ReactNode }) {
  const { user, openAuthModal } = useAuth()
  const pathname = usePathname()
  const t = useTranslations('saved')
  const [collections, setCollections] = useState<SavedCollection[]>([])
  const [collectionsLoading, setCollectionsLoading] = useState(false)
  const [pendingKeys, setPendingKeys] = useState<Set<string>>(() => new Set())
  const [itemsByKey, setItemsByKey] = useState<Record<string, SavedItem>>({})
  const [pickerItem, setPickerItem] = useState<SavedItem | null>(null)
  const [confirmationItem, setConfirmationItem] = useState<SavedItem | null>(null)
  const hydratedKeysRef = useRef<Set<string>>(new Set())
  const itemsByKeyRef = useRef(itemsByKey)
  const pendingKeysRef = useRef(pendingKeys)
  const confirmationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    itemsByKeyRef.current = itemsByKey
  }, [itemsByKey])

  useEffect(() => {
    pendingKeysRef.current = pendingKeys
  }, [pendingKeys])

  useEffect(() => {
    hydratedKeysRef.current = new Set()
    setItemsByKey({})
    setCollections([])
    setPickerItem(null)
    setConfirmationItem(null)
  }, [user?.id])

  useEffect(
    () => () => {
      if (confirmationTimerRef.current) clearTimeout(confirmationTimerRef.current)
    },
    []
  )

  const loadCollections = useCallback(async () => {
    if (!SAVED_ITEMS_ENABLED || !user) {
      setCollections([])
      return []
    }

    setCollectionsLoading(true)
    try {
      const result = await savedApi.listCollections()
      const sorted = sortCollections(result.collections)
      setCollections(sorted)
      return sorted
    } finally {
      setCollectionsLoading(false)
    }
  }, [user])

  const mergeItems = useCallback((items: SavedItem[]) => {
    if (items.length === 0) return
    setItemsByKey(current => {
      let next = current
      for (const item of items) {
        next = upsertSavedItemCache(next, item)
      }
      return next
    })
  }, [])

  const loadItems = useCallback(
    async (params: ListSavedItemsParams = {}, signal?: AbortSignal) => {
      const result = await savedApi.listItems(params, signal)
      mergeItems(result.items)
      return result
    },
    [mergeItems]
  )

  const hydrateKeys = useCallback(
    async (keys: string[]) => {
      if (!SAVED_ITEMS_ENABLED || !user || keys.length === 0) return
      const pending = keys.filter(key => !hydratedKeysRef.current.has(key))
      if (pending.length === 0) return

      pending.forEach(key => hydratedKeysRef.current.add(key))
      try {
        const result = await savedApi.listItems({ keys: pending })
        mergeItems(result.items)
      } catch {
        pending.forEach(key => hydratedKeysRef.current.delete(key))
      }
    },
    [mergeItems, user]
  )

  const findSavedItem = useCallback(
    (canonicalKey: string) => itemsByKey[canonicalKey],
    [itemsByKey]
  )

  const isPending = useCallback(
    (canonicalKey: string) => pendingKeys.has(canonicalKey),
    [pendingKeys]
  )

  const showConfirmation = useCallback((item: SavedItem) => {
    if (confirmationTimerRef.current) clearTimeout(confirmationTimerRef.current)
    setConfirmationItem(item)
    confirmationTimerRef.current = setTimeout(() => {
      setConfirmationItem(null)
      confirmationTimerRef.current = null
    }, 5000)
  }, [])

  const toggleSaved = useCallback(
    async (input: SaveToggleInput): Promise<SavedItem | null> => {
      if (!SAVED_ITEMS_ENABLED) return null
      if (!user) {
        openAuthModal(pathname || '/')
        return null
      }

      const canonicalKey =
        input.item.kind === 'stay'
          ? buildStayCanonicalKey(input.item.supplierCode, input.item.supplierHotelId)
          : buildAttractionCanonicalKey(input.item.placeId)

      if (pendingKeysRef.current.has(canonicalKey)) return null

      const existing = itemsByKeyRef.current[canonicalKey]
      const nextPending = new Set(pendingKeysRef.current).add(canonicalKey)
      pendingKeysRef.current = nextPending
      setPendingKeys(nextPending)

      try {
        if (existing) {
          setItemsByKey(current => removeSavedItemFromCache(current, canonicalKey))
          await savedApi.unsaveItem(existing.id)
          if (pickerItem?.id === existing.id) setPickerItem(null)
          if (confirmationItem?.id === existing.id) setConfirmationItem(null)
          return null
        }

        const optimisticItem = buildOptimisticSavedItem({
          canonicalKey,
          sourceArtifactId: input.source.artifactId,
          snapshot: input.optimisticSnapshot,
        })
        setItemsByKey(current => upsertSavedItemCache(current, optimisticItem))

        const result = await savedApi.saveItem(input)
        setItemsByKey(current => upsertSavedItemCache(current, result.item))
        showConfirmation(result.item)
        return result.item
      } catch (error) {
        if (existing) {
          setItemsByKey(current => upsertSavedItemCache(current, existing))
        } else {
          setItemsByKey(current => removeSavedItemFromCache(current, canonicalKey))
        }
        throw error
      } finally {
        const next = new Set(pendingKeysRef.current)
        next.delete(canonicalKey)
        pendingKeysRef.current = next
        setPendingKeys(next)
      }
    },
    [confirmationItem?.id, openAuthModal, pathname, pickerItem?.id, showConfirmation, user]
  )

  const createCollection = useCallback(async (name: string, initialItemId?: string) => {
    const created = await savedApi.createCollection(name, initialItemId)
    setCollections(current => sortCollections([...current, created]))
    if (initialItemId) {
      setItemsByKey(current =>
        updateSavedItemCollections(current, initialItemId, ids =>
          ids.includes(created.id) ? ids : [...ids, created.id]
        )
      )
      setPickerItem(current =>
        current?.id === initialItemId
          ? { ...current, collectionIds: [...current.collectionIds, created.id] }
          : current
      )
    }
    return created
  }, [])

  const renameCollection = useCallback(async (collectionId: string, name: string) => {
    const renamed = await savedApi.renameCollection(collectionId, name)
    setCollections(current =>
      sortCollections(current.map(item => (item.id === collectionId ? renamed : item)))
    )
    return renamed
  }, [])

  const deleteCollection = useCallback(async (collectionId: string) => {
    await savedApi.deleteCollection(collectionId)
    setCollections(current => current.filter(item => item.id !== collectionId))
    setItemsByKey(current => {
      const next: Record<string, SavedItem> = {}
      for (const [key, item] of Object.entries(current)) {
        next[key] = {
          ...item,
          collectionIds: item.collectionIds.filter(id => id !== collectionId),
        }
      }
      return next
    })
  }, [])

  const addItemToCollection = useCallback(
    async (collectionId: string, itemId: string) => {
      await savedApi.addItemToCollection(collectionId, itemId)
      setItemsByKey(current =>
        updateSavedItemCollections(current, itemId, ids =>
          ids.includes(collectionId) ? ids : [...ids, collectionId]
        )
      )
      setPickerItem(current =>
        current?.id === itemId && !current.collectionIds.includes(collectionId)
          ? { ...current, collectionIds: [...current.collectionIds, collectionId] }
          : current
      )
      void loadCollections()
    },
    [loadCollections]
  )

  const removeItemFromCollection = useCallback(
    async (collectionId: string, itemId: string) => {
      await savedApi.removeItemFromCollection(collectionId, itemId)
      setItemsByKey(current =>
        updateSavedItemCollections(current, itemId, ids => ids.filter(id => id !== collectionId))
      )
      setPickerItem(current =>
        current?.id === itemId
          ? {
              ...current,
              collectionIds: current.collectionIds.filter(id => id !== collectionId),
            }
          : current
      )
      void loadCollections()
    },
    [loadCollections]
  )

  const unsaveItem = useCallback(async (itemId: string) => {
    const existing = Object.values(itemsByKeyRef.current).find(item => item.id === itemId)
    await savedApi.unsaveItem(itemId)
    if (!existing) return
    setItemsByKey(current => removeSavedItemFromCache(current, existing.canonicalKey))
    setConfirmationItem(current => (current?.id === itemId ? null : current))
    setPickerItem(current => (current?.id === itemId ? null : current))
  }, [])

  const openCollectionPicker = useCallback((item: SavedItem) => {
    setConfirmationItem(null)
    setPickerItem(item)
  }, [])

  const value = useMemo<SavedItemsContextValue>(
    () => ({
      enabled: SAVED_ITEMS_ENABLED,
      collections,
      collectionsLoading,
      findSavedItem,
      isPending,
      hydrateKeys,
      loadCollections,
      loadItems,
      toggleSaved,
      createCollection,
      renameCollection,
      deleteCollection,
      addItemToCollection,
      removeItemFromCollection,
      unsaveItem,
      openCollectionPicker,
    }),
    [
      addItemToCollection,
      collections,
      collectionsLoading,
      createCollection,
      deleteCollection,
      findSavedItem,
      hydrateKeys,
      isPending,
      loadCollections,
      loadItems,
      openCollectionPicker,
      removeItemFromCollection,
      renameCollection,
      toggleSaved,
      unsaveItem,
    ]
  )

  return (
    <SavedItemsContext.Provider value={value}>
      {children}
      {confirmationItem ? (
        <div
          className="bg-foreground text-background fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-md px-3 py-2 shadow-lg md:bottom-6"
          role="status"
          aria-live="polite"
        >
          <BookmarkCheck className="size-4 shrink-0" aria-hidden="true" />
          <span className="text-sm font-medium">{t('confirmation.saved')}</span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="h-7"
            onClick={() => openCollectionPicker(confirmationItem)}
          >
            {t('confirmation.addToCollection')}
          </Button>
        </div>
      ) : null}
      <SavedCollectionPicker
        open={Boolean(pickerItem)}
        item={pickerItem}
        collections={collections}
        loading={collectionsLoading}
        onOpenChange={open => !open && setPickerItem(null)}
        onLoad={loadCollections}
        onCreate={createCollection}
        onAdd={addItemToCollection}
        onRemove={removeItemFromCollection}
      />
    </SavedItemsContext.Provider>
  )
}

export function useSavedItems(): SavedItemsContextValue {
  const context = useContext(SavedItemsContext)
  if (!context) {
    throw new Error('useSavedItems must be used within SavedItemsProvider')
  }
  return context
}
