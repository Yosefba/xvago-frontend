import { cookies } from 'next/headers'
import SidebarStateClient from './SidebarStateClient'

const SIDEBAR_COOKIE_NAME = 'sidebar_state'

interface SidebarStateWrapperProps {
  children: React.ReactNode
}

/**
 * Server wrapper that reads sidebar state from cookies
 * and passes it to the client layout for SSR consistency.
 */
export default async function SidebarStateWrapper({ children }: SidebarStateWrapperProps) {
  const cookieStore = await cookies()
  const sidebarCookie = cookieStore.get(SIDEBAR_COOKIE_NAME)?.value
  const defaultOpen = sidebarCookie === 'true'

  return <SidebarStateClient defaultOpen={defaultOpen}>{children}</SidebarStateClient>
}
