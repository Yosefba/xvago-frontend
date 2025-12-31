import { useEffect } from 'react'
import { useRouter, usePathname } from '@/i18n/routing'
import { useAuth } from '@/contexts/authContext'

/**
 * Hook for protected pages - redirects to home and opens auth modal if not authenticated.
 * Returns { isLoading, isAuthenticated } for conditional rendering.
 */
export function useRequireAuth() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, loading, openAuthModal } = useAuth()

  useEffect(() => {
    // Wait for auth state to load
    if (loading) return

    // If not authenticated, redirect to home and open auth modal
    if (!user) {
      openAuthModal(pathname)
      router.replace('/')
    }
  }, [user, loading, pathname, router, openAuthModal])

  return {
    isLoading: loading,
    isAuthenticated: !!user,
  }
}
