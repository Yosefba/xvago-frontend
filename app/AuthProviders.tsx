'use client'

import { SnackbarProvider } from 'notistack'
import { AuthProvider } from '@/contexts/authContext'
import type { AuthBootstrap } from '@/lib/auth/bootstrap'

/**
 * Auth-scoped providers for routes that need user state + snackbars.
 */
export default function AuthProviders({
  children,
  deferAuth = false,
  authBootstrap,
}: {
  children: React.ReactNode
  deferAuth?: boolean
  authBootstrap?: AuthBootstrap
}) {
  return (
    <SnackbarProvider
      maxSnack={3}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'right',
      }}
      autoHideDuration={4000}
    >
      <AuthProvider defer={deferAuth} authBootstrap={authBootstrap}>
        {children}
      </AuthProvider>
    </SnackbarProvider>
  )
}
