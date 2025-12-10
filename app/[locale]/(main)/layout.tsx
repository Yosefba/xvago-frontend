import SidebarStateWrapper from './SidebarStateWrapper';

interface MainLayoutProps {
  children: React.ReactNode;
  hotel: React.ReactNode;
}

/**
 * Main layout for authenticated routes
 * This is now a Server Component! Client-side logic (sidebar state, providers)
 * is handled by SidebarStateWrapper.
 */
export default function MainLayout({ children, hotel }: MainLayoutProps) {
  return (
    <SidebarStateWrapper>
      {children}
      {hotel}
    </SidebarStateWrapper>
  );
}
