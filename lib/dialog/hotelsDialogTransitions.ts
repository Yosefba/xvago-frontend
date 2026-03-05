import type { DialogListType, HotelsDialogOpenRoute, HotelsDialogRoute } from './hotelsDialogTypes'

export const HOTELS_DIALOG_LIST_TYPE: DialogListType = 'hotels'

export const CLOSED_HOTELS_DIALOG_ROUTE: HotelsDialogRoute = {
  kind: 'closed',
}

export function isSameRoute(a: HotelsDialogRoute, b: HotelsDialogRoute) {
  if (a.kind !== b.kind) {
    return false
  }

  if (a.kind === 'closed' && b.kind === 'closed') {
    return a.messageId === b.messageId && a.dialogType === b.dialogType
  }

  if (a.kind === 'list' && b.kind === 'list') {
    return a.dialogType === b.dialogType && a.messageId === b.messageId
  }

  if (a.kind === 'detail' && b.kind === 'detail') {
    return a.dialogType === b.dialogType && a.messageId === b.messageId && a.hotelId === b.hotelId
  }

  if (a.kind === 'payment' && b.kind === 'payment') {
    return (
      a.dialogType === b.dialogType &&
      a.messageId === b.messageId &&
      a.hotelId === b.hotelId &&
      a.rateHash === b.rateHash
    )
  }

  return false
}

export function getRouteMessageId(route: HotelsDialogRoute): string | undefined {
  return route.messageId
}

export function isRouteOpen(route: HotelsDialogRoute): route is HotelsDialogOpenRoute {
  return route.kind !== 'closed'
}

export function openFromMessage(messageId: string): HotelsDialogRoute {
  return {
    kind: 'list',
    dialogType: HOTELS_DIALOG_LIST_TYPE,
    messageId,
  }
}

export function getClosedRoute(route: HotelsDialogRoute): HotelsDialogRoute {
  return {
    kind: 'closed',
    dialogType: route.dialogType,
    messageId: route.messageId,
  }
}

export function getListRoute(route: HotelsDialogRoute): HotelsDialogRoute | null {
  if (!route.messageId) {
    return null
  }

  return {
    kind: 'list',
    dialogType: HOTELS_DIALOG_LIST_TYPE,
    messageId: route.messageId,
  }
}

export function getDetailRoute(route: HotelsDialogRoute, hotelId: string): HotelsDialogRoute | null {
  if (!isRouteOpen(route) || !route.messageId) {
    return null
  }

  return {
    kind: 'detail',
    dialogType: HOTELS_DIALOG_LIST_TYPE,
    messageId: route.messageId,
    hotelId,
  }
}

export function getPaymentRoute(
  route: HotelsDialogRoute,
  rateHash?: string
): HotelsDialogRoute | null {
  if (route.kind !== 'detail' && route.kind !== 'payment') {
    return null
  }

  return {
    kind: 'payment',
    dialogType: HOTELS_DIALOG_LIST_TYPE,
    messageId: route.messageId,
    hotelId: route.hotelId,
    rateHash,
  }
}

export function getFallbackBackRoute(route: HotelsDialogRoute): HotelsDialogRoute {
  if (route.kind === 'payment') {
    return {
      kind: 'detail',
      dialogType: HOTELS_DIALOG_LIST_TYPE,
      messageId: route.messageId,
      hotelId: route.hotelId,
    }
  }

  if (route.kind === 'detail') {
    return getListRoute(route) ?? getClosedRoute(route)
  }

  return getClosedRoute(route)
}
