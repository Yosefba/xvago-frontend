import { cookies } from 'next/headers'
import SidebarStateClient from './SidebarStateClient'
import { resolveCurrencySnapshotFromCookieStore } from '@/lib/currency/cookies'
import { resolveExploreScopeFromCookieStore } from '@/lib/explore/cookies'
import { getServerCurrentUser } from '@/lib/api/server-auth'
import type { AuthBootstrap } from '@/lib/auth/bootstrap'
import { AUTH_COOKIE_NAME } from '@/lib/auth/constants'
import { SIDEBAR_COOKIE_NAME } from '@/lib/sidebar/constants'

interface MainLayoutProps {
  children: React.ReactNode
  hotel: React.ReactNode
  params: Promise<{ locale: string }>
}

/**
 * Main layout for the primary application shell.
 * This is a Server Component. Client-side layout logic is handled by SidebarStateClient.
 */
export default async function MainLayout({ children, hotel, params }: MainLayoutProps) {
  const { locale } = await params
  const cookieStore = await cookies()
  const currencySnapshot = resolveCurrencySnapshotFromCookieStore(cookieStore)
  const exploreScopeSnapshot = resolveExploreScopeFromCookieStore(cookieStore)
  const authToken = cookieStore.get(AUTH_COOKIE_NAME)?.value
  const sidebarCookie = cookieStore.get(SIDEBAR_COOKIE_NAME)?.value
  const initialSidebarOpen = sidebarCookie === undefined ? true : sidebarCookie === 'true'
  let authBootstrap: AuthBootstrap | undefined

  if (!authToken) {
    authBootstrap = { user: null }
  } else {
    const serverUser = await getServerCurrentUser(locale)
    if (serverUser !== undefined) {
      authBootstrap = { user: serverUser }
    }
  }

  return (
    <SidebarStateClient
      authBootstrap={authBootstrap}
      currencySnapshot={currencySnapshot}
      exploreScopeSnapshot={exploreScopeSnapshot}
      initialSidebarOpen={initialSidebarOpen}
    >
      {children}
      {hotel}
    </SidebarStateClient>
  )
}
