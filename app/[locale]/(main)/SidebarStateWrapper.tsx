'use client';

import React, { useState, useEffect } from 'react';
import { ResponsiveSidebar } from '../../../components/Sidebar/Sidebar';
import { useSidebarState } from '../../../hooks/useSidebarState';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import MainLayoutProviders from './MainLayoutProviders';
import AuthModalContainer from '@/components/AuthForm/AuthModalContainer';

interface SidebarStateWrapperProps {
  children: React.ReactNode;
}

/**
 * Client wrapper for sidebar state management and providers
 * This allows the parent layout to be a Server Component while
 * keeping sidebar state in localStorage (client-side only)
 * Also wraps providers that use navigation hooks (useParams, useRouter)
 * to prevent hydration issues
 */
export default function SidebarStateWrapper({ children }: SidebarStateWrapperProps) {
  const [isExpanded, setIsExpanded] = useSidebarState(false);
  const [mounted, setMounted] = useState(false);

  // Use custom useMediaQuery hook which handles SSR properly (starts with false)
  // Match the breakpoint used in TopBar (639px = sm - 1)
  const isMobile = useMediaQuery('(max-width: 639px)');

  // Prevent hydration mismatch by only applying margin after mount
  useEffect(() => {
    // Use setTimeout to avoid setState during render
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  // Only apply margin after component is mounted and not on mobile
  const shouldApplyMargin = mounted && !isMobile && isExpanded;

  return (
    <MainLayoutProviders>
      <div className="absolute inset-0 flex flex-col overflow-hidden">
        <div className="flex min-h-0 flex-1 items-stretch">
          <div className="flex min-w-0 grow flex-row">
            <div
              className={`bg-background relative flex min-h-0 max-w-full flex-1 flex-col transition-[margin-left] duration-300 ease-out ${
                shouldApplyMargin ? 'ml-[260px]' : 'ml-0'
              }`}
            >
              <ResponsiveSidebar isExpanded={isExpanded} setIsExpanded={setIsExpanded} />
              <div className="mt-16 flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
            </div>
          </div>
        </div>
      </div>
      <AuthModalContainer />
    </MainLayoutProviders>
  );
}
