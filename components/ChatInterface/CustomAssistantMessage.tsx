'use client'

import { Message } from '../../types/chat'
import {
  SearchResultChatDto,
  SearchResultDto,
  TravelArtifactMessageContent,
} from '../../types/searchResultDto'
import { DialogButton } from '../DialogButton/DialogButton'
import { TravelArtifactRenderer } from './TravelArtifactRenderer'

const HOTEL_COMPONENTS = new Set([
  'hotel_search_results',
  '60ca7d1876f175e9e61c55003b551cb8',
  'dialogButton',
])

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const readString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.length > 0 ? value : undefined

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
    appliedFilters: isRecord(record.appliedFilters)
      ? (record.appliedFilters as SearchResultDto['appliedFilters'])
      : undefined,
    warning: typeof record.warning === 'string' ? record.warning : undefined,
  }
}

const isTravelArtifact = (value: unknown): value is TravelArtifactMessageContent => {
  if (!isRecord(value)) return false
  if (value.component !== 'travel_artifact') return false
  if (!isRecord(value.artifact)) return false
  return typeof value.artifact.kind === 'string' && value.artifact.kind.length > 0
}

const readNestedTravelArtifact = (content: Record<string, unknown>): TravelArtifactMessageContent | null => {
  if (isTravelArtifact(content)) {
    return content
  }

  const metadata = isRecord(content.metadata) ? content.metadata : null
  if (!metadata || metadata.component !== 'travel_artifact') {
    return null
  }

  const candidate = {
    component: 'travel_artifact',
    text: readString(metadata.text),
    summary: readString(metadata.summary),
    artifact: metadata.artifact,
  }

  return isTravelArtifact(candidate) ? candidate : null
}

export const CustomAssistantMessage = (msg: Message) => {
  if (!isRecord(msg.content)) return null

  const content = msg.content
  const travelArtifact = readNestedTravelArtifact(content)
  if (travelArtifact) {
    return <TravelArtifactRenderer messageId={msg.id} content={travelArtifact} />
  }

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
