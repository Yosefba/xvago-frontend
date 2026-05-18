'use client'

import React from 'react'
import { DetailedButton } from './DetailedButton'
import { SearchResultChatDto, SearchResultDto } from '@/types/searchResultDto'
import { useHotelsDialogStore } from '@/stores/hotelsDialogStore'

interface DialogButtonProps {
  id: string
  data: SearchResultDto
  metadata: SearchResultChatDto['metadata']
  pageSize?: number
}

export const DialogButton = React.memo<DialogButtonProps>(({ id, data, metadata, pageSize }) => {
  const registerMessagePayload = useHotelsDialogStore(state => state.registerMessagePayload)
  const openFromMessage = useHotelsDialogStore(state => state.openFromMessage)

  React.useEffect(() => {
    registerMessagePayload({
      messageId: id,
      data,
      metadata,
      pageSize,
    })
  }, [data, id, metadata, pageSize, registerMessagePayload])

  const firstImage =
    metadata.destinationPhoto?.webformatURL || data?.hotels?.[0]?.images?.[0]?.replace('{size}', '320x175') || ''

  const handleOpen = React.useCallback(() => {
    openFromMessage({
      messageId: id,
      data,
      metadata,
      pageSize,
    })
  }, [data, id, metadata, pageSize, openFromMessage])

  return (
    <DetailedButton
      photoPath={firstImage}
      onOpen={handleOpen}
      label={metadata.text}
      checkIn={metadata.checkIn ?? metadata.check_in ?? ''}
      checkOut={metadata.checkOut ?? metadata.check_out ?? ''}
    />
  )
})

DialogButton.displayName = 'DialogButton'
