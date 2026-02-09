'use client'

import { useRouter } from '@/i18n/routing'
import { GoogleOAuthProvider } from '@react-oauth/google'

import { useAuth } from '@/contexts/authContext'

import { AuthModal } from './AuthModal'
import { AuthFormContent } from './AuthFormContent'

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ''

/**
 * Container component that renders the AuthModal based on auth context state.
 * This should be included in the app's provider tree to enable the auth modal globally.
 */
export function AuthModalContainer() {
  const router = useRouter()
  const { showAuthModal, closeAuthModal, redirectAfterLogin } = useAuth()
  const isGoogleOAuthEnabled = Boolean(googleClientId)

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
      {showAuthModal &&
        (isGoogleOAuthEnabled ? (
          <GoogleOAuthProvider clientId={googleClientId}>
            <AuthFormContent onSuccess={handleSuccess} />
          </GoogleOAuthProvider>
        ) : (
          <AuthFormContent onSuccess={handleSuccess} enableGoogleAuth={false} />
        ))}
    </AuthModal>
  )
}

// Default export for backward compatibility
export default AuthModalContainer
