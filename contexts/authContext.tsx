'use client'

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { useRouter } from '@/i18n/routing'
import * as authApi from '@/lib/api/auth'
import { HttpError } from '@/lib/api/client'
import type { User } from '@/lib/api/types'
import type { AuthBootstrap } from '@/lib/auth/bootstrap'

/** Context value */
interface AuthContextValue {
  user: User | null
  loading: boolean
  /** Call after a successful login */
  setUser: (user: User) => void
  /** Global logout – clears cookie + local state */
  logout: () => Promise<void>
  /** Update user profile */
  updateProfile: (
    profileData: Partial<Pick<User, 'firstName' | 'lastName' | 'phone'>>
  ) => Promise<void>
  /** Auth modal state */
  showAuthModal: boolean
  openAuthModal: (redirectPath?: string) => void
  closeAuthModal: () => void
  /** Path to redirect to after successful login */
  redirectAfterLogin: string | null
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function getBootstrapState(authBootstrap?: AuthBootstrap): { user: User | null; loading: boolean } {
  if (!authBootstrap) {
    return {
      user: null,
      loading: true,
    }
  }

  return {
    user: authBootstrap.user,
    loading: false,
  }
}

async function resolveCurrentUser(): Promise<User | null> {
  try {
    return await authApi.getCurrentUser()
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) {
      return null
    }

    throw error
  }
}

export const AuthProvider = ({
  children,
  defer = false,
  authBootstrap,
}: {
  children: ReactNode
  defer?: boolean
  authBootstrap?: AuthBootstrap
}) => {
  const hasAuthBootstrap = authBootstrap !== undefined
  const [user, setUser] = useState<User | null>(() => getBootstrapState(authBootstrap).user)
  const [loading, setLoading] = useState(() => getBootstrapState(authBootstrap).loading)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [redirectAfterLogin, setRedirectAfterLogin] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (!hasAuthBootstrap) {
      return
    }

    setUser(authBootstrap.user)
    setLoading(false)
  }, [authBootstrap, hasAuthBootstrap])

  /** On mount we ask the backend for the current session (if any) */
  useEffect(() => {
    if (hasAuthBootstrap) {
      return
    }

    let cancelled = false

    const fetchUser = async () => {
      try {
        const userData = await resolveCurrentUser()
        if (!cancelled) {
          setUser(userData)
        }
      } catch (error) {
        if (!cancelled) {
          setUser(null)
          console.error('Failed to resolve current user', error)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    if (!defer) {
      fetchUser()
      return () => {
        cancelled = true
      }
    }

    const run = () => {
      if (!cancelled) {
        fetchUser()
      }
    }

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = window.requestIdleCallback(run, { timeout: 2000 })
      return () => {
        cancelled = true
        window.cancelIdleCallback(id)
      }
    }

    const timeout = setTimeout(run, 0)
    return () => {
      cancelled = true
      clearTimeout(timeout)
    }
  }, [defer, hasAuthBootstrap])

  /** Logout – uses backend route that clears the HttpOnly JWT cookie */
  const logout = async () => {
    setLoading(true)
    try {
      await authApi.logout()
      setUser(null)
      router.push('/')
    } catch {
      // Even if API fails, clear local user data
      setUser(null)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const openAuthModal = (redirectPath?: string) => {
    if (redirectPath) {
      setRedirectAfterLogin(redirectPath)
    }
    setShowAuthModal(true)
  }

  const closeAuthModal = () => {
    setShowAuthModal(false)
    setRedirectAfterLogin(null)
  }

  const updateProfile = async (
    profileData: Partial<Pick<User, 'firstName' | 'lastName' | 'phone'>>
  ) => {
    const updatedUser = await authApi.updateProfile(profileData)
    setUser(updatedUser)
  }

  const value: AuthContextValue = {
    user,
    loading,
    setUser,
    logout,
    updateProfile,
    showAuthModal,
    openAuthModal,
    closeAuthModal,
    redirectAfterLogin,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
