'use client'

import { http } from '@/lib/api/client'

export type SavedItemKind = 'stay' | 'attraction'
export type SavedItemSourceKind = 'chat_artifact'

export interface SavedCollection {
  id: string
  name: string
  itemCount: number
  coverImages: string[]
  createdAt: string
  updatedAt: string
}

export interface SavedStaySnapshot {
  version: 1
  kind: 'stay'
  title: string
  hotelId?: string
  placeId?: string
  address?: string
  locationLabel?: string
  imageUrl?: string
  starRating?: number
  reviewRating?: number
  reviewCount?: number
  boardName?: string
  freeCancellation?: boolean
  lastSeenRate?: {
    amount: number
    currency: string
    capturedAt: string
  }
}

export interface SavedAttractionSnapshot {
  version: 1
  kind: 'attraction'
  title: string
  subtitle?: string
  locationLabel?: string
  imageUrl?: string
  rating?: number
  reviewCount?: number
  lowestPrice?: number
  currencyCode?: string
  productCount?: number
  attractionKind?: string
}

export type SavedItemSnapshot = SavedStaySnapshot | SavedAttractionSnapshot

export interface SavedItem {
  id: string
  kind: SavedItemKind
  canonicalKey: string
  sourceKind: SavedItemSourceKind
  sourceChatId: string | null
  sourceRunId: string | null
  sourceArtifactId: string
  snapshot: SavedItemSnapshot
  collectionIds: string[]
  createdAt: string
  updatedAt: string
}

export type SaveItemInput =
  | {
      source: { kind: 'chat_artifact'; artifactId: string; searchId?: string }
      item: {
        kind: 'stay'
        hotelId: string
        supplierCode: string
        supplierHotelId: string
      }
    }
  | {
      source: { kind: 'chat_artifact'; artifactId: string; searchId?: string }
      item: {
        kind: 'attraction'
        placeId: string
        attractionId?: string
      }
    }

export interface ListSavedItemsParams {
  collectionId?: string
  kind?: SavedItemKind
  page?: number
  pageSize?: number
  keys?: string[]
}

export interface SavedItemsResponse {
  items: SavedItem[]
  pagination: {
    page: number
    pageSize: number
    totalItems: number
    totalPages: number
    hasNextPage: boolean
    hasPreviousPage: boolean
  }
}

export const savedApi = {
  async listCollections(signal?: AbortSignal): Promise<{
    collections: SavedCollection[]
  }> {
    const { data } = await http.get<{
      collections?: SavedCollection[]
    }>('/saved/collections', { signal })

    return {
      collections: Array.isArray(data.collections) ? data.collections : [],
    }
  },

  async createCollection(name: string, initialItemId?: string): Promise<SavedCollection> {
    const { data } = await http.post<{ collection: SavedCollection }>('/saved/collections', {
      name,
      ...(initialItemId ? { initialItemId } : {}),
    })
    return data.collection
  },

  async renameCollection(collectionId: string, name: string): Promise<SavedCollection> {
    const { data } = await http.put<{ collection: SavedCollection }>(
      `/saved/collections/${collectionId}`,
      { name }
    )
    return data.collection
  },

  async deleteCollection(collectionId: string): Promise<void> {
    await http.delete(`/saved/collections/${collectionId}`)
  },

  async listItems(
    params: ListSavedItemsParams = {},
    signal?: AbortSignal
  ): Promise<SavedItemsResponse> {
    const { data } = await http.get<SavedItemsResponse>('/saved/items', {
      signal,
      params: {
        ...(params.collectionId ? { collectionId: params.collectionId } : {}),
        ...(params.kind ? { kind: params.kind } : {}),
        ...(params.page ? { page: params.page } : {}),
        ...(params.pageSize ? { pageSize: params.pageSize } : {}),
        ...(params.keys?.length ? { keys: params.keys.join(',') } : {}),
      },
    })
    return data
  },

  async saveItem(input: SaveItemInput): Promise<{
    item: SavedItem
    reused: boolean
  }> {
    const { data } = await http.post<{
      item: SavedItem
      reused: boolean
    }>('/saved/items', input)
    return data
  },

  async unsaveItem(itemId: string): Promise<void> {
    await http.delete(`/saved/items/${itemId}`)
  },

  async addItemToCollection(
    collectionId: string,
    itemId: string
  ): Promise<{
    itemId: string
    reused: boolean
  }> {
    const { data } = await http.post<{ itemId: string; reused: boolean }>(
      `/saved/collections/${collectionId}/items`,
      { itemId }
    )
    return data
  },

  async removeItemFromCollection(collectionId: string, itemId: string): Promise<void> {
    await http.delete(`/saved/collections/${collectionId}/items/${itemId}`)
  },
}
