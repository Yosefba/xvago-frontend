'use client'

import { useRouter } from '@/i18n/routing'
import { GoogleOAuthProvider } from '@react-oauth/google'

import { useAuth } from '@/contexts/authContext'

import { AuthModal } from './AuthModal'
import { AuthFormContent } from './AuthFormContent'
import { useAuthFormState } from './hooks/useAuthFormState'

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ''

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
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthModal open={showAuthModal} onOpenChange={handleOpenChange}>
        <AuthFormContent onSuccess={handleSuccess} />
      </AuthModal>
    </GoogleOAuthProvider>
  )
}

// Default export for backward compatibility
export default AuthModalContainer
