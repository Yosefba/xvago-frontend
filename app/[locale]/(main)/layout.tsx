import { cookies } from 'next/headers'
import SidebarStateClient from './SidebarStateClient'
import { resolveCurrencySnapshotFromCookieStore } from '@/lib/currency/cookies'

interface MainLayoutProps {
  children: React.ReactNode
  hotel: React.ReactNode
}

/**
 * Main layout for authenticated routes
 * This is a Server Component. Client-side layout logic is handled by SidebarStateClient.
 */
export default async function MainLayout({ children, hotel }: MainLayoutProps) {
  const cookieStore = await cookies()
  const currencySnapshot = resolveCurrencySnapshotFromCookieStore(cookieStore)

  return (
    <SidebarStateClient currencySnapshot={currencySnapshot}>
      {children}
      {hotel}
    </SidebarStateClient>
  )
}
