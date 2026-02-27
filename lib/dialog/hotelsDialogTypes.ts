import type { CurrencySource, SupportedCurrency } from '@/lib/currency/constants'
import type { AvailableFilters, HotelDto, HotelFilters, SearchResultDto } from '@/lib/api/hotels'
import type { SearchResultChatDto } from '@/types/searchResultDto'

export type HotelsDialogView = 'list' | 'detail' | 'payment'

export interface HotelsDialogRouteState {
  open: boolean
  view: HotelsDialogView
  messageId?: string
  hotelId?: string
  rateHash?: string
}

export interface HotelsDialogSessionState {
  messageId: string
  metadata: SearchResultChatDto['metadata']
  initialData: SearchResultDto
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
  effectiveCurrency?: SupportedCurrency
  effectiveCurrencySource?: CurrencySource
  lastAppliedFiltersKey: string
}

export interface OpenHotelsDialogPayload {
  messageId: string
  data: SearchResultDto
  metadata: SearchResultChatDto['metadata']
}
