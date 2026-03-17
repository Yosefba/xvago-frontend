import type { HotelsDialogRoute } from './hotelsDialogTypes'
import {
  CLOSED_HOTELS_DIALOG_ROUTE,
  HOTELS_DIALOG_LIST_TYPE,
  openFromMessage,
} from './hotelsDialogTransitions'

const DIALOG_PARAM = 'dialog'
const MESSAGE_ID_PARAM = 'messageId'
const HOTEL_ID_PARAM = 'hotelId'
const VIEW_PARAM = 'view'
const RATE_HASH_PARAM = 'rateHash'

export const HOTELS_DIALOG_VIEW = 'hotels'

interface ReadHotelsDialogRouteResult {
  route: HotelsDialogRoute
  wasNormalized: boolean
}

function clearHotelsDialogParams(params: URLSearchParams) {
  params.delete(DIALOG_PARAM)
  params.delete(MESSAGE_ID_PARAM)
  params.delete(HOTEL_ID_PARAM)
  params.delete(VIEW_PARAM)
  params.delete(RATE_HASH_PARAM)
}

function getDialogParamsString(search: string): string {
  const source = new URLSearchParams(search)
  const dialogParams = new URLSearchParams()

  const keys = [DIALOG_PARAM, MESSAGE_ID_PARAM, HOTEL_ID_PARAM, VIEW_PARAM, RATE_HASH_PARAM]
  for (const key of keys) {
    const value = source.get(key)
    if (value !== null) {
      dialogParams.set(key, value)
    }
  }

  return dialogParams.toString()
}

function getDialogParamsStringFromRoute(route: HotelsDialogRoute): string {
  const normalized = buildHotelsDialogSearch(route, '')
  return normalized.startsWith('?') ? normalized.slice(1) : normalized
}

function shouldNormalizeHotelsParams(
  dialogType: string | null,
  messageId: string | undefined,
  hotelId: string | undefined,
  viewParam: string | null,
  rateHash: string | undefined
) {
  // If another dialog type is currently active, do not normalize it.
  if (dialogType !== null && dialogType !== HOTELS_DIALOG_VIEW) {
    return false
  }

  return (
    dialogType === HOTELS_DIALOG_VIEW ||
    messageId !== undefined ||
    hotelId !== undefined ||
    viewParam !== null ||
    rateHash !== undefined
  )
}

function parseHotelsDialogRoute(search: string): HotelsDialogRoute {
  const params = new URLSearchParams(search)
  const dialogType = params.get(DIALOG_PARAM)
  const messageId = params.get(MESSAGE_ID_PARAM) ?? undefined
  const hotelId = params.get(HOTEL_ID_PARAM) ?? undefined
  const viewParam = params.get(VIEW_PARAM)
  const rateHash = params.get(RATE_HASH_PARAM) ?? undefined

  if (dialogType !== HOTELS_DIALOG_VIEW) {
    return CLOSED_HOTELS_DIALOG_ROUTE
  }

  if (!messageId) {
    return {
      kind: 'closed',
      dialogType: HOTELS_DIALOG_LIST_TYPE,
    }
  }

  if (viewParam === 'payment' && hotelId) {
    return {
      kind: 'payment',
      dialogType: HOTELS_DIALOG_LIST_TYPE,
      messageId,
      hotelId,
      rateHash,
    }
  }

  if (hotelId) {
    return {
      kind: 'detail',
      dialogType: HOTELS_DIALOG_LIST_TYPE,
      messageId,
      hotelId,
    }
  }

  return openFromMessage(messageId)
}

export function readHotelsDialogRouteState(search: string): ReadHotelsDialogRouteResult {
  const params = new URLSearchParams(search)
  const dialogType = params.get(DIALOG_PARAM)
  const messageId = params.get(MESSAGE_ID_PARAM) ?? undefined
  const hotelId = params.get(HOTEL_ID_PARAM) ?? undefined
  const viewParam = params.get(VIEW_PARAM)
  const rateHash = params.get(RATE_HASH_PARAM) ?? undefined

  const route = parseHotelsDialogRoute(search)
  const shouldNormalize = shouldNormalizeHotelsParams(
    dialogType,
    messageId,
    hotelId,
    viewParam,
    rateHash
  )
  const wasNormalized =
    shouldNormalize && getDialogParamsString(search) !== getDialogParamsStringFromRoute(route)

  return {
    route,
    wasNormalized,
  }
}

export function buildHotelsDialogSearch(nextRoute: HotelsDialogRoute, currentSearch: string): string {
  const params = new URLSearchParams(currentSearch)
  clearHotelsDialogParams(params)

  if (nextRoute.kind !== 'closed') {
    params.set(DIALOG_PARAM, HOTELS_DIALOG_VIEW)
    params.set(MESSAGE_ID_PARAM, nextRoute.messageId)

    if (nextRoute.kind === 'detail' || nextRoute.kind === 'payment') {
      params.set(HOTEL_ID_PARAM, nextRoute.hotelId)
    }

    if (nextRoute.kind === 'payment') {
      params.set(VIEW_PARAM, 'payment')
      if (nextRoute.rateHash) {
        params.set(RATE_HASH_PARAM, nextRoute.rateHash)
      }
    }
  }

  const query = params.toString()
  return query ? `?${query}` : ''
}

export function pushHotelsDialogState(nextRoute: HotelsDialogRoute) {
  const nextSearch = buildHotelsDialogSearch(nextRoute, window.location.search)
  const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`
  window.history.pushState(window.history.state, '', nextUrl)
}

export function replaceHotelsDialogState(nextRoute: HotelsDialogRoute) {
  const nextSearch = buildHotelsDialogSearch(nextRoute, window.location.search)
  const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`
  window.history.replaceState(window.history.state, '', nextUrl)
}
