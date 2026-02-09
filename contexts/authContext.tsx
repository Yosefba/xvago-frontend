'use client'

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { useRouter } from '@/i18n/routing'
import * as authApi from '@/lib/api/auth'
import type { User } from '@/lib/api/types'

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

export const AuthProvider = ({
  children,
  defer = false,
}: {
  children: ReactNode
  defer?: boolean
}) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [redirectAfterLogin, setRedirectAfterLogin] = useState<string | null>(null)
  const router = useRouter()

  /** On mount we ask the backend for the current session (if any) */
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await authApi.getCurrentUser()
        setUser(userData)
      } catch (error) {
        setUser(null)
        // HttpError has .status property, not .response.status
        const isUnauthorized = error instanceof Error && 'status' in error && error.status === 401
        if (!isUnauthorized) {
          // Non-401 errors are unexpected and should be logged
        }
      } finally {
        setLoading(false)
      }
    }

    if (!defer) {
      fetchUser()
      return
    }

    let cancelled = false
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

    const timeout = window.setTimeout(run, 0)
    return () => {
      cancelled = true
      window.clearTimeout(timeout)
    }
  }, [defer])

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
