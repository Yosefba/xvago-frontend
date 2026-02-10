'use client'

import { useEffect, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import { useAuth } from '@/contexts/authContext'

/**
 * Opens the auth modal when the URL includes auth intent query params.
 * Example: ?auth=1&next=/my-bookings
 */
export default function AuthIntentListener() {
  const searchParams = useSearchParams()
  const { openAuthModal, showAuthModal } = useAuth()
  const handledKeyRef = useRef<string | null>(null)

  useEffect(() => {
    const authIntent = searchParams.get('auth')
    if (authIntent !== '1') {
      handledKeyRef.current = null
      return
    }

    const nextPath = searchParams.get('next') ?? undefined
    const key = `${authIntent}:${nextPath ?? ''}`

    if (handledKeyRef.current === key || showAuthModal) {
      return
    }

    handledKeyRef.current = key
    openAuthModal(nextPath)
  }, [searchParams, openAuthModal, showAuthModal])

  return null
}
