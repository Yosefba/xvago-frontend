'use client'

import { useRouter } from '@/i18n/routing'
import dynamic from 'next/dynamic'

import { useAuth } from '@/contexts/authContext'

import { AuthModal } from './AuthModal'
import { useAuthFormState } from './hooks/useAuthFormState'

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ''

// Lazy load heavy components
const GoogleOAuthProvider = dynamic(
  () => import('@react-oauth/google').then(mod => mod.GoogleOAuthProvider),
  { ssr: false }
)

const AuthFormContent = dynamic(() => import('./AuthFormContent').then(mod => mod.AuthFormContent))

/**
 * Container component that renders the AuthModal based on auth context state.
 * This should be included in the app's provider tree to enable the auth modal globally.
 */
export function AuthModalContainer() {
  const router = useRouter()
  const { showAuthModal, closeAuthModal, redirectAfterLogin } = useAuth()
  const resetFormState = useAuthFormState(state => state.reset)

  const handleSuccess = () => {
    resetFormState()

    // Capture redirect before clearing it
    const redirectTo = redirectAfterLogin
    closeAuthModal()

    if (redirectTo) {
      router.push(redirectTo)
    }
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      closeAuthModal()
    }
  }

  return (
    <AuthModal open={showAuthModal} onOpenChange={handleOpenChange}>
      {showAuthModal && (
        <GoogleOAuthProvider clientId={googleClientId}>
          <AuthFormContent onSuccess={handleSuccess} />
        </GoogleOAuthProvider>
      )}
    </AuthModal>
  )
}

// Default export for backward compatibility
export default AuthModalContainer
