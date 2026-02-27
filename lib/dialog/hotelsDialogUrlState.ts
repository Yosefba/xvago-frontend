import type { HotelsDialogRouteState } from './hotelsDialogTypes'

const DIALOG_PARAM = 'dialog'
const MESSAGE_ID_PARAM = 'messageId'
const HOTEL_ID_PARAM = 'hotelId'
const VIEW_PARAM = 'view'
const RATE_HASH_PARAM = 'rateHash'

export const HOTELS_DIALOG_VIEW = 'hotels'

function clearHotelsDialogParams(params: URLSearchParams) {
  params.delete(DIALOG_PARAM)
  params.delete(MESSAGE_ID_PARAM)
  params.delete(HOTEL_ID_PARAM)
  params.delete(VIEW_PARAM)
  params.delete(RATE_HASH_PARAM)
}

export function readHotelsDialogRouteState(search: string): HotelsDialogRouteState {
  const params = new URLSearchParams(search)

  const dialogType = params.get(DIALOG_PARAM)
  const messageId = params.get(MESSAGE_ID_PARAM) ?? undefined
  const hotelId = params.get(HOTEL_ID_PARAM) ?? undefined
  const viewParam = params.get(VIEW_PARAM)
  const rateHash = params.get(RATE_HASH_PARAM) ?? undefined

  const open = dialogType === HOTELS_DIALOG_VIEW && Boolean(messageId)

  if (!open) {
    return {
      open: false,
      view: 'list',
    }
  }

  if (viewParam === 'payment' && hotelId) {
    return {
      open: true,
      view: 'payment',
      messageId,
      hotelId,
      rateHash,
    }
  }

  if (hotelId) {
    return {
      open: true,
      view: 'detail',
      messageId,
      hotelId,
    }
  }

  return {
    open: true,
    view: 'list',
    messageId,
  }
}

export function buildHotelsDialogSearch(
  nextState: HotelsDialogRouteState,
  currentSearch: string
): string {
  const params = new URLSearchParams(currentSearch)
  clearHotelsDialogParams(params)

  if (nextState.open && nextState.messageId) {
    params.set(DIALOG_PARAM, HOTELS_DIALOG_VIEW)
    params.set(MESSAGE_ID_PARAM, nextState.messageId)

    if (nextState.hotelId) {
      params.set(HOTEL_ID_PARAM, nextState.hotelId)

      if (nextState.view === 'payment') {
        params.set(VIEW_PARAM, 'payment')
        if (nextState.rateHash) {
          params.set(RATE_HASH_PARAM, nextState.rateHash)
        }
      }
    }
  }

  const query = params.toString()
  return query ? `?${query}` : ''
}

export function pushHotelsDialogState(nextState: HotelsDialogRouteState) {
  const nextSearch = buildHotelsDialogSearch(nextState, window.location.search)
  const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`
  window.history.pushState(window.history.state, '', nextUrl)
}

export function replaceHotelsDialogState(nextState: HotelsDialogRouteState) {
  const nextSearch = buildHotelsDialogSearch(nextState, window.location.search)
  const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`
  window.history.replaceState(window.history.state, '', nextUrl)
}
