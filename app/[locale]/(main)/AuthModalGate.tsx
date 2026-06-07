'use client'

import dynamic from 'next/dynamic'
import { useAuth } from '@/contexts/authContext'

const AuthModalContainer = dynamic(() => import('@/components/AuthForm/AuthModalContainer'), {
  ssr: false,
})

/**
 * Load auth modal code only when the modal is requested.
 * Keeps non-critical auth UI and dependencies out of the initial main-layout bundle.
 */
export default function AuthModalGate() {
  const { showAuthModal } = useAuth()

  if (!showAuthModal) {
    return null
  }

  return <AuthModalContainer />
}
