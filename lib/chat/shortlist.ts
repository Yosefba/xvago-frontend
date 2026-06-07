import type { ChatShortlistItem } from '@/lib/api/chat-shortlist'

export const MAX_COMPARE_ITEMS = 3

export function getShortlistHotelKey(
  supplierCode: string,
  supplierHotelId: string
): string {
  return `${supplierCode}:${supplierHotelId}`
}

export function addOptimisticShortlistItem(
  items: ChatShortlistItem[],
  item: ChatShortlistItem
): ChatShortlistItem[] {
  return [...items, item]
}

export function replaceOptimisticShortlistItem(
  items: ChatShortlistItem[],
  optimisticId: string,
  persistedItem: ChatShortlistItem
): ChatShortlistItem[] {
  return [
    ...items.filter(
      item =>
        item.id !== optimisticId &&
        !(
          item.supplierCode === persistedItem.supplierCode &&
          item.supplierHotelId === persistedItem.supplierHotelId
        )
    ),
    persistedItem,
  ]
}

export function removeShortlistItem(
  items: ChatShortlistItem[],
  itemId: string
): ChatShortlistItem[] {
  return items.filter(item => item.id !== itemId)
}

export function updateCompareSelection(
  selectedIds: string[],
  itemId: string,
  maximum = MAX_COMPARE_ITEMS
): string[] {
  if (selectedIds.includes(itemId)) {
    return selectedIds.filter(id => id !== itemId)
  }
  return selectedIds.length >= maximum ? selectedIds : [...selectedIds, itemId]
}
