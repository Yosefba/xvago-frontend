import type { AvailableFilters, HotelDto, HotelFilters, SearchResultDto } from '@/lib/api/hotels'
import type { SearchResultChatDto } from '@/types/searchResultDto'

export type DialogListType = 'hotels'

export interface HotelsDialogClosedRoute {
  kind: 'closed'
  dialogType?: DialogListType
  /**
   * Keeps the last active message id while closed to preserve session affinity
   * during hydration/popstate flows.
   */
  messageId?: string
}

export interface HotelsDialogListRoute {
  kind: 'list'
  dialogType: 'hotels'
  messageId: string
}

export interface HotelsDialogDetailRoute {
  kind: 'detail'
  dialogType: 'hotels'
  messageId: string
  hotelId: string
}

export interface HotelsDialogPaymentRoute {
  kind: 'payment'
  dialogType: 'hotels'
  messageId: string
  hotelId: string
  rateHash?: string
}

export type HotelsDialogRoute =
  | HotelsDialogClosedRoute
  | HotelsDialogListRoute
  | HotelsDialogDetailRoute
  | HotelsDialogPaymentRoute

export type HotelsDialogOpenRoute = Exclude<HotelsDialogRoute, HotelsDialogClosedRoute>

export interface DialogSessionsByType {
  hotels: Record<string, HotelsDialogSessionState>
}

export interface HotelsDialogSessionState {
  messageId: string
  metadata: SearchResultChatDto['metadata']
  initialData: SearchResultDto
  pageSize: number
  filters: HotelFilters
  allHotels: HotelDto[]
  pagination?: SearchResultDto['pagination']
  searchId: string
  loading: boolean
  loadingMore: boolean
  initialLoadComplete: boolean
  availableFilters: AvailableFilters | null
  availableFiltersSearchId?: string
  loadingFilters: boolean
  applyingFilters: boolean
  lastAppliedFiltersKey: string
}

export interface OpenHotelsDialogPayload {
  messageId: string
  data: SearchResultDto
  metadata: SearchResultChatDto['metadata']
  pageSize?: number
}
