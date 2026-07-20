'use client'

import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { useLocale } from 'next-intl'
import {
  clearExploreScopeCookie,
  readExploreScopeFromDocumentCookie,
  setExploreScopeCookie,
} from '@/lib/explore/cookies'
import { formatScopeLabel } from '@/lib/explore/formatting'
import {
  type ExploreScopePreference,
  type ExploreScopeSnapshot,
  locationToScope,
  scopeToRequestParams,
} from '@/lib/explore/scope'
import type { ExploreLocationSearchResult } from '@/lib/api/explore'

type ExploreScopeListener = () => void

const listeners = new Set<ExploreScopeListener>()
let clientScopeSnapshot: ExploreScopePreference | undefined
let serverScopeSnapshot: ExploreScopePreference | undefined
let cachedScopeSignature: string | undefined
let serverScopeSignature: string | undefined

function scopeSignature(scope?: ExploreScopePreference): string | undefined {
  if (!scope) return undefined
  return JSON.stringify({
    city: scope.city,
    country: scope.country,
    displayName: scope.displayName,
    locationId: scope.locationId,
  })
}

function updateClientScopeSnapshot(scope: ExploreScopePreference | undefined) {
  const signature = scopeSignature(scope)
  if (signature === cachedScopeSignature) {
    return
  }

  cachedScopeSignature = signature
  clientScopeSnapshot = scope
}

function readClientScopeSnapshot(): ExploreScopePreference | undefined {
  if (typeof document === 'undefined') {
    return clientScopeSnapshot ?? serverScopeSnapshot
  }

  updateClientScopeSnapshot(readExploreScopeFromDocumentCookie())
  return clientScopeSnapshot ?? serverScopeSnapshot
}

function subscribe(listener: ExploreScopeListener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function notifyScopeChange() {
  const previousSignature = cachedScopeSignature
  updateClientScopeSnapshot(readExploreScopeFromDocumentCookie())
  if (cachedScopeSignature !== previousSignature) {
    listeners.forEach(listener => listener())
  }
}

export function bootstrapExploreScopeSnapshot(snapshot: ExploreScopeSnapshot) {
  const signature = scopeSignature(snapshot.scope)
  if (signature === serverScopeSignature) {
    return
  }

  serverScopeSignature = signature
  serverScopeSnapshot = snapshot.scope
}

export function applyExploreScope(scope: ExploreScopePreference) {
  setExploreScopeCookie(scope)
  notifyScopeChange()
}

export function clearExploreScope() {
  clearExploreScopeCookie()
  notifyScopeChange()
}

export function useExploreScope() {
  const locale = useLocale()
  const scope = useSyncExternalStore(
    subscribe,
    readClientScopeSnapshot,
    () => serverScopeSnapshot
  )

  const bootstrappedRef = useRef(false)

  useEffect(() => {
    if (!serverScopeSnapshot || bootstrappedRef.current || clientScopeSnapshot) {
      return
    }

    setExploreScopeCookie(serverScopeSnapshot)
    notifyScopeChange()
    bootstrappedRef.current = true
  }, [])

  const setScope = useCallback((next: ExploreScopePreference) => {
    applyExploreScope(next)
  }, [])

  const setScopeFromLocation = useCallback((location: ExploreLocationSearchResult) => {
    applyExploreScope(locationToScope(location))
  }, [])

  const clearScope = useCallback(() => {
    clearExploreScope()
  }, [])

  const requestParams = useMemo(() => scopeToRequestParams(scope), [scope])
  const label = useMemo(
    () => formatScopeLabel(scope?.city, scope?.country, locale),
    [locale, scope?.city, scope?.country]
  )

  return {
    scope,
    setScope,
    setScopeFromLocation,
    clearScope,
    label,
    ...requestParams,
  }
}
