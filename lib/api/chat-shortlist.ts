import { http } from '@/lib/api/client'

export interface ChatShortlistSnapshot {
  version: 1
  name: string
  address?: string
  city?: string
  countryCode?: string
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

export interface ChatShortlistItem {
  id: string
  chatId: string
  sourceRunId: string | null
  sourceArtifactId: string
  hotelId: string
  supplierCode: string
  supplierHotelId: string
  snapshot: ChatShortlistSnapshot
  createdAt: string
  updatedAt: string
}

export interface AddChatShortlistItemInput {
  artifactId: string
  searchId?: string
  hotelId: string
  supplierCode: string
  supplierHotelId: string
}

export const chatShortlistApi = {
  async list(chatId: string, signal?: AbortSignal): Promise<ChatShortlistItem[]> {
    const { data } = await http.get<{ items?: ChatShortlistItem[] }>(
      `/chats/${chatId}/shortlist`,
      { signal }
    )
    return Array.isArray(data.items) ? data.items : []
  },

  async add(
    chatId: string,
    input: AddChatShortlistItemInput
  ): Promise<{ item: ChatShortlistItem; reused: boolean }> {
    const { data } = await http.post<{ item: ChatShortlistItem; reused: boolean }>(
      `/chats/${chatId}/shortlist`,
      input
    )
    return data
  },

  async remove(chatId: string, itemId: string): Promise<void> {
    await http.delete(`/chats/${chatId}/shortlist/${itemId}`)
  },
}
