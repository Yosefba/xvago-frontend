'use client'

import { useRouter } from '@/i18n/routing'

import { useAuth } from '@/contexts/authContext'

import { AuthModal } from './AuthModal'
import { AuthFormContent } from './AuthFormContent'

/**
 * Container component that renders the AuthModal based on auth context state.
 * This should be included in the app's provider tree to enable the auth modal globally.
 */
export function AuthModalContainer() {
  const router = useRouter()
  const { showAuthModal, closeAuthModal, redirectAfterLogin } = useAuth()
  const isGoogleOAuthEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED !== 'false'

  const handleSuccess = () => {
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
      {showAuthModal && <AuthFormContent onSuccess={handleSuccess} enableGoogleAuth={isGoogleOAuthEnabled} />}
    </AuthModal>
  )
}

// Default export for backward compatibility
export default AuthModalContainer
