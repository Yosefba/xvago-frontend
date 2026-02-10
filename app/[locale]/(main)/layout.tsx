import SidebarStateClient from './SidebarStateClient'

interface MainLayoutProps {
  children: React.ReactNode
  hotel: React.ReactNode
}

/**
 * Main layout for authenticated routes
 * This is a Server Component. Client-side layout logic is handled by SidebarStateClient.
 */
export default function MainLayout({ children, hotel }: MainLayoutProps) {
  return (
    <SidebarStateClient>
      {children}
      {hotel}
    </SidebarStateClient>
  )
}
