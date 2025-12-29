'use client'

import { useParams, useRouter } from 'next/navigation'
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
  const params = useParams()
  const locale = (params?.locale as string) || 'en'

  const { showAuthModal, closeAuthModal, redirectAfterLogin } = useAuth()
  const resetFormState = useAuthFormState((state) => state.reset)

  const handleSuccess = () => {
    resetFormState()
    closeAuthModal()

    if (redirectAfterLogin) {
      router.push(`/${locale}${redirectAfterLogin}`)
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
