'use client'

import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { useRouter } from '@/i18n/routing'
import { useAuth } from '@/contexts/authContext'

interface RequireAuthProps {
  nextPath: string
  children: ReactNode
  fallback?: ReactNode
}

/**
 * Client-side auth gate for pages where auth state is resolved from AuthProvider.
 * Redirects unauthenticated users to home with auth intent and keeps authenticated users in place.
 */
export function RequireAuth({ nextPath, children, fallback = null }: RequireAuthProps) {
  const router = useRouter()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (loading || user) {
      return
    }

    router.replace(`/?auth=1&next=${encodeURIComponent(nextPath)}`, { scroll: false })
  }, [loading, user, router, nextPath])

  if (loading || !user) {
    return <>{fallback}</>
  }

  return <>{children}</>
}

