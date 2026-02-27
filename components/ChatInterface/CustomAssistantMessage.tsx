'use client'

import { Message } from '../../types/chat'
import { SearchResultChatDto, SearchResultDto } from '../../types/searchResultDto'
import { DialogButton } from '../DialogButton/DialogButton'
import {
  isSupportedCurrency,
  isKnownCurrencySource,
  normalizeCurrencySource,
} from '@/lib/currency/constants'

const HOTEL_COMPONENTS = new Set([
  'hotel_search_results',
  '60ca7d1876f175e9e61c55003b551cb8',
  'dialogButton',
])

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const toSearchResultDto = (value: unknown): SearchResultDto => {
  const record = isRecord(value) ? value : {}
  const pagination = isRecord(record.pagination) ? record.pagination : {}

  return {
    total: typeof record.total === 'number' ? record.total : 0,
    hotels: Array.isArray(record.hotels) ? (record.hotels as SearchResultDto['hotels']) : [],
    pagination: {
      page: typeof pagination.page === 'number' ? pagination.page : 1,
      pageSize: typeof pagination.pageSize === 'number' ? pagination.pageSize : 20,
      totalPages: typeof pagination.totalPages === 'number' ? pagination.totalPages : 1,
    },
    searchId: typeof record.searchId === 'string' ? record.searchId : '',
    effectiveCurrency: typeof record.effectiveCurrency === 'string' && isSupportedCurrency(record.effectiveCurrency)
      ? record.effectiveCurrency
      : undefined,
    currencySource:
      typeof record.currencySource === 'string'
        ? isKnownCurrencySource(record.currencySource)
          ? record.currencySource
          : normalizeCurrencySource(record.currencySource)
        : undefined,
    appliedFilters: isRecord(record.appliedFilters)
      ? (record.appliedFilters as SearchResultDto['appliedFilters'])
      : undefined,
    warning: typeof record.warning === 'string' ? record.warning : undefined,
  }
}

export const CustomAssistantMessage = (msg: Message) => {
  if (!isRecord(msg.content)) return null

  const content = msg.content
  const nestedMetadata = isRecord(content.metadata) ? content.metadata : null
  const nestedComponent =
    nestedMetadata && typeof nestedMetadata.component === 'string' ? nestedMetadata.component : null

  // Handle nested structure: { metadata, data }
  if (nestedComponent && HOTEL_COMPONENTS.has(nestedComponent)) {
    return (
      <DialogButton
        id={msg.id}
        data={toSearchResultDto(content.data)}
        metadata={nestedMetadata as SearchResultChatDto['metadata']}
      />
    )
  }

  // Handle legacy flat structure
  const legacyComponent = typeof content.component === 'string' ? content.component : null
  if (!legacyComponent || !HOTEL_COMPONENTS.has(legacyComponent)) {
    return null
  }

  const legacyData = toSearchResultDto(isRecord(content.data) ? content.data : content)

  return (
    <DialogButton
      id={msg.id}
      data={legacyData}
      metadata={content as SearchResultChatDto['metadata']}
    />
  )
}
