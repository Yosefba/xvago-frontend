'use client'

import React from 'react'
import { Check, FolderPlus, Loader2, Plus } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useIsMobile } from '@/hooks/use-mobile'
import type { SavedCollection, SavedItem } from '@/lib/api/saved'
import { cn } from '@/lib/utils'

const COLLECTION_PICKER_NAME_INPUT_ID = 'saved-collection-picker-name'

interface SavedCollectionPickerProps {
  open: boolean
  item: SavedItem | null
  collections: SavedCollection[]
  loading: boolean
  onOpenChange: (open: boolean) => void
  onLoad: () => Promise<SavedCollection[]>
  onCreate: (name: string, initialItemId: string) => Promise<SavedCollection>
  onAdd: (collectionId: string, itemId: string) => Promise<void>
  onRemove: (collectionId: string, itemId: string) => Promise<void>
}

function PickerBody({
  item,
  collections,
  loading,
  onCreate,
  onAdd,
  onRemove,
}: Omit<SavedCollectionPickerProps, 'open' | 'onOpenChange' | 'onLoad'>) {
  const t = useTranslations('saved.collectionPicker')
  const [creating, setCreating] = React.useState(false)
  const [name, setName] = React.useState('')
  const [pendingIds, setPendingIds] = React.useState<Set<string>>(() => new Set())
  const [error, setError] = React.useState<string | null>(null)
  const [membershipIds, setMembershipIds] = React.useState<Set<string>>(
    () => new Set(item?.collectionIds ?? [])
  )

  React.useEffect(() => {
    setMembershipIds(new Set(item?.collectionIds ?? []))
    setCreating(false)
    setName('')
    setError(null)
  }, [item])

  const toggle = async (collection: SavedCollection) => {
    if (!item || pendingIds.has(collection.id)) return
    const wasMember = membershipIds.has(collection.id)
    setMembershipIds(current => {
      const next = new Set(current)
      if (wasMember) next.delete(collection.id)
      else next.add(collection.id)
      return next
    })
    setPendingIds(current => new Set(current).add(collection.id))
    setError(null)

    try {
      if (wasMember) {
        await onRemove(collection.id, item.id)
      } else {
        await onAdd(collection.id, item.id)
      }
    } catch {
      setMembershipIds(current => {
        const next = new Set(current)
        if (wasMember) next.add(collection.id)
        else next.delete(collection.id)
        return next
      })
      setError(t('updateError'))
    } finally {
      setPendingIds(current => {
        const next = new Set(current)
        next.delete(collection.id)
        return next
      })
    }
  }

  const create = async () => {
    if (!item || !name.trim()) return
    const pendingKey = 'new'
    setPendingIds(current => new Set(current).add(pendingKey))
    setError(null)
    try {
      const collection = await onCreate(name.trim(), item.id)
      setMembershipIds(current => new Set(current).add(collection.id))
      setName('')
      setCreating(false)
    } catch {
      setError(t('createError'))
    } finally {
      setPendingIds(current => {
        const next = new Set(current)
        next.delete(pendingKey)
        return next
      })
    }
  }

  return (
    <div className="flex min-h-0 flex-col">
      <div className="max-h-[48vh] min-h-32 overflow-y-auto px-1 py-2">
        {loading ? (
          <div className="text-muted-foreground flex min-h-28 items-center justify-center gap-2">
            <Loader2 className="size-4 animate-spin" />
            <span className="text-sm">{t('loading')}</span>
          </div>
        ) : collections.length === 0 ? (
          <div className="text-muted-foreground flex min-h-28 flex-col items-center justify-center px-5 text-center">
            <FolderPlus className="mb-2 size-6" />
            <p className="text-sm">{t('empty')}</p>
          </div>
        ) : (
          <div className="space-y-1">
            {collections.map(collection => {
              const selected = membershipIds.has(collection.id)
              const pending = pendingIds.has(collection.id)
              return (
                <button
                  key={collection.id}
                  type="button"
                  className="hover:bg-muted flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-left disabled:cursor-not-allowed disabled:opacity-60"
                  onClick={() => void toggle(collection)}
                  disabled={pending}
                  aria-pressed={selected}
                  aria-label={t('toggleCollection', {
                    name: collection.name,
                    status: selected ? t('inCollection') : t('notInCollection'),
                  })}
                >
                  <span
                    className={cn(
                      'border-border flex size-5 shrink-0 items-center justify-center rounded border',
                      selected && 'border-primary bg-primary text-primary-foreground'
                    )}
                  >
                    {pending ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : selected ? (
                      <Check className="size-3.5" />
                    ) : null}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    {collection.name}
                  </span>
                  <span className="text-muted-foreground text-xs">{collection.itemCount}</span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="border-border border-t pt-3">
        {error ? (
          <p className="text-destructive mb-2 px-2 text-sm" role="alert">
            {error}
          </p>
        ) : null}
        {creating ? (
          <div className="flex gap-2">
            <div className="min-w-0 flex-1 space-y-2">
              <Label htmlFor={COLLECTION_PICKER_NAME_INPUT_ID} className="sr-only">
                {t('namePlaceholder')}
              </Label>
              <Input
                id={COLLECTION_PICKER_NAME_INPUT_ID}
                name="collectionName"
                value={name}
                onChange={event => setName(event.target.value)}
                placeholder={t('namePlaceholder')}
                maxLength={100}
                autoComplete="off"
                spellCheck={false}
                onKeyDown={event => {
                  if (event.key === 'Enter') void create()
                  if (event.key === 'Escape') setCreating(false)
                }}
              />
            </div>
            <Button
              type="button"
              onClick={() => void create()}
              disabled={!name.trim() || pendingIds.has('new')}
            >
              {pendingIds.has('new') ? <Loader2 className="size-4 animate-spin" /> : t('create')}
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-start gap-2"
            onClick={() => setCreating(true)}
          >
            <Plus className="size-4" />
            {t('newCollection')}
          </Button>
        )}
      </div>
    </div>
  )
}

export function SavedCollectionPicker(props: SavedCollectionPickerProps) {
  const isMobile = useIsMobile()
  const t = useTranslations('saved.collectionPicker')
  const { open, onLoad } = props

  React.useEffect(() => {
    if (open) {
      void onLoad()
    }
  }, [onLoad, open])

  const body = (
    <PickerBody
      item={props.item}
      collections={props.collections}
      loading={props.loading}
      onCreate={props.onCreate}
      onAdd={props.onAdd}
      onRemove={props.onRemove}
    />
  )

  if (isMobile) {
    return (
      <Drawer open={props.open} onOpenChange={props.onOpenChange}>
        <DrawerContent className="px-4 pb-5">
          <DrawerHeader className="px-0 text-left">
            <DrawerTitle>{t('title')}</DrawerTitle>
            <DrawerDescription>{t('description')}</DrawerDescription>
          </DrawerHeader>
          {body}
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description')}</DialogDescription>
        </DialogHeader>
        {body}
      </DialogContent>
    </Dialog>
  )
}
