'use client'

import { useEffect, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import { usePathname, useRouter } from '@/i18n/routing'
import { useAuth } from '@/contexts/authContext'

function sanitizeNextPath(value: string | null): string | undefined {
  if (!value) {
    return undefined
  }

  if (!value.startsWith('/') || value.startsWith('//')) {
    return undefined
  }

  return value
}

function clearAuthIntentFromUrl(
  pathname: string,
  searchParams: { toString(): string },
  router: ReturnType<typeof useRouter>
) {
  const params = new URLSearchParams(searchParams.toString())
  params.delete('auth')
  params.delete('next')
  const queryString = params.toString()
  router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false })
}

/**
 * Opens the auth modal when the URL includes auth intent query params.
 * Example: ?auth=1&next=/my-bookings
 */
export default function AuthIntentListener() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { openAuthModal, showAuthModal, user, loading } = useAuth()
  const handledKeyRef = useRef<string | null>(null)

  useEffect(() => {
    const authIntent = searchParams.get('auth')
    if (authIntent !== '1') {
      handledKeyRef.current = null
      return
    }

    const nextPath = sanitizeNextPath(searchParams.get('next'))
    const key = `${authIntent}:${nextPath ?? ''}`

    if (loading) {
      return
    }

    if (user) {
      handledKeyRef.current = key

      if (nextPath && nextPath !== pathname) {
        router.replace(nextPath, { scroll: false })
        return
      }

      clearAuthIntentFromUrl(pathname, searchParams, router)
      return
    }

    if (handledKeyRef.current === key || showAuthModal) {
      return
    }

    handledKeyRef.current = key
    openAuthModal(nextPath)
  }, [searchParams, openAuthModal, showAuthModal, user, loading, pathname, router])

  return null
}
