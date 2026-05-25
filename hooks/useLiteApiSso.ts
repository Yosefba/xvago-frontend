'use client'

import { useCallback, useState } from 'react'
import { createLiteApiSsoLink } from '@/lib/api/auth'

const DEFAULT_LITEAPI_REDIRECT_URL = '/hotels'

type FallbackMode = 'assign' | 'newTab'

type LiteApiSsoOptions = {
  fallbackUrl?: string
  fallbackMode?: FallbackMode
}

function isSafeRelativePath(value: string): boolean {
  return value.startsWith('/') && !value.startsWith('//')
}

function openFallbackUrl(fallbackUrl: string | undefined, fallbackMode: FallbackMode): void {
  if (!fallbackUrl || typeof window === 'undefined') {
    return
  }

  if (fallbackMode === 'newTab') {
    window.open(fallbackUrl, '_blank', 'noopener,noreferrer')
    return
  }

  window.location.assign(fallbackUrl)
}

export function useLiteApiSso() {
  const [loading, setLoading] = useState(false)

  const startLiteApiSso = useCallback(
    async (
      redirectUrl = DEFAULT_LITEAPI_REDIRECT_URL,
      { fallbackUrl, fallbackMode = 'assign' }: LiteApiSsoOptions = {}
    ) => {
      if (typeof window === 'undefined') {
        return
      }

      const safeRedirectUrl = isSafeRelativePath(redirectUrl)
        ? redirectUrl
        : DEFAULT_LITEAPI_REDIRECT_URL

      if (safeRedirectUrl !== redirectUrl) {
        openFallbackUrl(fallbackUrl, fallbackMode)
        return
      }

      setLoading(true)

      try {
        const { loginUrl } = await createLiteApiSsoLink(safeRedirectUrl)
        window.location.assign(loginUrl)
      } catch {
        openFallbackUrl(fallbackUrl, fallbackMode)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return {
    loading,
    startLiteApiSso,
  }
}
