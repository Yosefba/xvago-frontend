 'use client'

import { SnackbarProvider } from 'notistack'
import { AuthProvider } from '@/contexts/authContext'

/**
 * Auth-scoped providers for routes that need user state + snackbars.
 */
export default function AuthProviders({
  children,
  deferAuth = false,
}: {
  children: React.ReactNode
  deferAuth?: boolean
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
      <AuthProvider defer={deferAuth}>{children}</AuthProvider>
    </SnackbarProvider>
  )
}
